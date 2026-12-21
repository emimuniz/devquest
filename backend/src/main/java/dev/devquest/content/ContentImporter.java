package dev.devquest.content;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

import dev.devquest.content.ContentBundle.MissionFile;
import dev.devquest.content.ContentDocuments.ChallengeDoc;
import dev.devquest.content.ContentDocuments.ConceptDoc;
import dev.devquest.content.ContentDocuments.LevelDoc;
import dev.devquest.content.ContentDocuments.MissionDoc;
import dev.devquest.content.ContentDocuments.OptionDoc;
import dev.devquest.content.ContentDocuments.ProjectDoc;
import dev.devquest.content.ContentDocuments.QuestionDoc;
import dev.devquest.content.ContentDocuments.SourceDoc;
import dev.devquest.content.ContentDocuments.StepDoc;
import dev.devquest.content.ContentDocuments.TrackDoc;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Grava um {@link ContentBundle} já validado. É idempotente: missões cujo arquivo não mudou
 * (mesmo hash) ficam intactas; quando muda, a versão da missão é incrementada.
 */
@Component
public class ContentImporter {

	private final JdbcClient jdbc;

	ContentImporter(JdbcClient jdbc) {
		this.jdbc = jdbc;
	}

	public record ImportReport(int created, int updated, int unchanged, int archived) {
	}

	@Transactional
	public ImportReport importAll(ContentBundle bundle) {
		bundle.catalog().tracks().forEach(this::upsertTrack);
		Map<String, UUID> conceptIds = new HashMap<>();
		for (ConceptDoc concept : bundle.catalog().concepts()) {
			conceptIds.put(concept.slug(), upsertConcept(concept));
		}
		Map<String, UUID> sourceIds = new HashMap<>();
		for (SourceDoc source : bundle.sources()) {
			sourceIds.put(source.slug(), upsertSource(source));
		}
		for (ConceptDoc concept : bundle.catalog().concepts()) {
			replaceConceptLinks(concept, conceptIds, sourceIds);
		}
		Map<String, UUID> levelIds = new HashMap<>();
		for (LevelDoc level : bundle.levels()) {
			UUID levelId = upsertLevel(level);
			levelIds.put(level.slug(), levelId);
			replaceQuestions("level_id", levelId, level.exam());
			upsertProject(levelId, level.project());
		}

		int created = 0;
		int updated = 0;
		int unchanged = 0;
		List<UUID> importedMissions = new ArrayList<>();
		for (MissionFile file : bundle.missions()) {
			MissionDoc mission = file.mission();
			UUID conceptId = conceptIds.get(mission.concept());
			UUID levelId = levelIds.get(mission.level());
			Optional<ExistingMission> existing = findMission(conceptId, mission.slug());
			if (existing.isPresent() && file.hash().equals(existing.get().contentHash())) {
				unchanged++;
				importedMissions.add(existing.get().id());
				continue;
			}
			UUID missionId;
			if (existing.isEmpty()) {
				missionId = insertMission(conceptId, levelId, mission, file.hash());
				created++;
			}
			else {
				// Missões sem hash vieram do seed SQL: recebem o conteúdo sem mudar de versão.
				int version = existing.get().contentHash() == null ? existing.get().version()
						: existing.get().version() + 1;
				missionId = existing.get().id();
				updateMission(missionId, levelId, mission, file.hash(), version);
				updated++;
			}
			replaceMissionContent(missionId, mission, sourceIds);
			importedMissions.add(missionId);
		}
		int archived = archiveMissingMissions(bundle, importedMissions);
		return new ImportReport(created, updated, unchanged, archived);
	}

	private void upsertTrack(TrackDoc track) {
		jdbc.sql("""
				insert into learning_track (slug, title, description, position) values (:slug, :title, :description, :position)
				on conflict (slug) do update set title = excluded.title, description = excluded.description,
				    position = excluded.position, updated_at = now()
				""")
			.param("slug", track.slug())
			.param("title", track.title())
			.param("description", track.description())
			.param("position", track.position())
			.update();
	}

	private UUID upsertConcept(ConceptDoc concept) {
		return jdbc.sql("""
				insert into learning_concept (track_id, slug, title, summary, position)
				select t.id, :slug, :title, :summary, :position from learning_track t where t.slug = :track
				on conflict (track_id, slug) do update set title = excluded.title, summary = excluded.summary,
				    position = excluded.position, updated_at = now()
				returning id
				""")
			.param("track", concept.track())
			.param("slug", concept.slug())
			.param("title", concept.title())
			.param("summary", concept.summary())
			.param("position", concept.position())
			.query(UUID.class)
			.single();
	}

	private UUID upsertSource(SourceDoc source) {
		return jdbc.sql("""
				insert into source (slug, title, author, url, source_type, published_on, accessed_on, summary, validation_status)
				values (:slug, :title, :author, :url, :type, :publishedOn, :accessedOn, :summary, :validation)
				on conflict (slug) do update set title = excluded.title, author = excluded.author, url = excluded.url,
				    source_type = excluded.source_type, published_on = excluded.published_on,
				    accessed_on = excluded.accessed_on, summary = excluded.summary,
				    validation_status = excluded.validation_status, updated_at = now()
				returning id
				""")
			.param("slug", source.slug())
			.param("title", source.title())
			.param("author", source.author())
			.param("url", source.url())
			.param("type", source.type().name())
			.param("publishedOn", source.publishedOn())
			.param("accessedOn", source.accessedOn())
			.param("summary", source.summary())
			.param("validation", source.validation().name())
			.query(UUID.class)
			.single();
	}

	private void replaceConceptLinks(ConceptDoc concept, Map<String, UUID> conceptIds, Map<String, UUID> sourceIds) {
		UUID conceptId = conceptIds.get(concept.slug());
		jdbc.sql("delete from concept_prerequisite where concept_id = :id").param("id", conceptId).update();
		concept.prerequisites()
			.forEach(p -> jdbc.sql("""
					insert into concept_prerequisite (concept_id, prerequisite_id, strength) values (:concept, :prerequisite, :strength)
					""")
				.param("concept", conceptId)
				.param("prerequisite", conceptIds.get(p.concept()))
				.param("strength", p.strength().name())
				.update());
		jdbc.sql("delete from concept_source where concept_id = :id").param("id", conceptId).update();
		concept.sources()
			.forEach(s -> jdbc.sql("insert into concept_source (concept_id, source_id) values (:concept, :source)")
				.param("concept", conceptId)
				.param("source", sourceIds.get(s))
				.update());
	}

	private record ExistingMission(UUID id, String contentHash, int version) {
	}

	private Optional<ExistingMission> findMission(UUID conceptId, String slug) {
		return jdbc.sql("select id, content_hash, version from mission where concept_id = :concept and slug = :slug")
			.param("concept", conceptId)
			.param("slug", slug)
			.query(ExistingMission.class)
			.optional();
	}

	private UUID insertMission(UUID conceptId, UUID levelId, MissionDoc mission, String hash) {
		return jdbc.sql("""
				insert into mission (concept_id, level_id, slug, title, objective, estimated_minutes, difficulty, position,
				    status, content_hash)
				values (:concept, :level, :slug, :title, :objective, :minutes, :difficulty, :position, :status, :hash)
				returning id
				""")
			.param("concept", conceptId)
			.param("level", levelId)
			.param("slug", mission.slug())
			.params(missionFields(mission, hash))
			.query(UUID.class)
			.single();
	}

	private void updateMission(UUID missionId, UUID levelId, MissionDoc mission, String hash, int version) {
		jdbc.sql("""
				update mission set level_id = :level, title = :title, objective = :objective, estimated_minutes = :minutes,
				    difficulty = :difficulty, position = :position, status = :status, content_hash = :hash,
				    version = :version, updated_at = now()
				where id = :id
				""")
			.param("id", missionId)
			.param("level", levelId)
			.param("version", version)
			.params(missionFields(mission, hash))
			.update();
	}

	private static Map<String, Object> missionFields(MissionDoc mission, String hash) {
		return Map.of("title", mission.title(), "objective", mission.objective(), "minutes",
				mission.estimatedMinutes(), "difficulty", mission.difficulty().name(), "position", mission.position(),
				"status", mission.status().name(), "hash", hash);
	}

	private void replaceMissionContent(UUID missionId, MissionDoc mission, Map<String, UUID> sourceIds) {
		replaceQuestions("mission_id", missionId, mission.quiz());
		jdbc.sql("delete from mission_step where mission_id = :id").param("id", missionId).update();
		jdbc.sql("delete from mission_source where mission_id = :id").param("id", missionId).update();
		for (int i = 0; i < mission.references().size(); i++) {
			jdbc.sql("insert into mission_source (mission_id, source_id, position) values (:mission, :source, :position)")
				.param("mission", missionId)
				.param("source", sourceIds.get(mission.references().get(i)))
				.param("position", i + 1)
				.update();
		}

		// Desafios mantêm o id entre versões (upsert por slug) para preservar o histórico de tentativas.
		Map<String, UUID> challengeIds = new HashMap<>();
		for (ChallengeDoc challenge : mission.challenges()) {
			challengeIds.put(challenge.slug(), upsertChallenge(missionId, challenge));
		}
		// Desafios removidos do YAML só são apagados se ninguém respondeu; senão ficam sem etapa, preservando o histórico.
		jdbc.sql("""
				delete from challenge c where c.mission_id = :id and not (c.slug = any(:slugs))
				  and not exists (select 1 from challenge_attempt a where a.challenge_id = c.id)
				""")
			.param("id", missionId)
			.param("slugs", challengeIds.keySet().toArray(String[]::new))
			.update();

		for (int i = 0; i < mission.steps().size(); i++) {
			StepDoc step = mission.steps().get(i);
			UUID stepId = jdbc.sql("""
					insert into mission_step (mission_id, position, kind, title, body, claim_kind, challenge_id)
					values (:mission, :position, :kind, :title, :body, :claim, :challenge)
					returning id
					""")
				.param("mission", missionId)
				.param("position", i + 1)
				.param("kind", step.kind().name())
				.param("title", step.title())
				.param("body", step.body().strip())
				.param("claim", step.claim().name())
				.param("challenge", step.challenge() == null ? null : challengeIds.get(step.challenge()))
				.query(UUID.class)
				.single();
			step.sources()
				.forEach(s -> jdbc.sql("insert into mission_step_source (step_id, source_id) values (:step, :source)")
					.param("step", stepId)
					.param("source", sourceIds.get(s))
					.update());
		}
	}

	private UUID upsertChallenge(UUID missionId, ChallengeDoc challenge) {
		UUID id = jdbc.sql("""
				insert into challenge (mission_id, slug, format, difficulty, objective, prompt, evaluation_criteria,
				    solution, common_mistakes)
				values (:mission, :slug, :format, :difficulty, :objective, :prompt, :criteria, :solution, :mistakes)
				on conflict (mission_id, slug) do update set format = excluded.format, difficulty = excluded.difficulty,
				    objective = excluded.objective, prompt = excluded.prompt,
				    evaluation_criteria = excluded.evaluation_criteria, solution = excluded.solution,
				    common_mistakes = excluded.common_mistakes, updated_at = now()
				returning id
				""")
			.param("mission", missionId)
			.param("slug", challenge.slug())
			.param("format", challenge.format().name())
			.param("difficulty", challenge.difficulty().name())
			.param("objective", challenge.objective())
			.param("prompt", challenge.prompt().strip())
			.param("criteria", challenge.criteria().strip())
			.param("solution", challenge.solution().strip())
			.param("mistakes", challenge.commonMistakes().strip())
			.query(UUID.class)
			.single();
		jdbc.sql("delete from challenge_option where challenge_id = :id").param("id", id).update();
		jdbc.sql("delete from challenge_hint where challenge_id = :id").param("id", id).update();
		for (int i = 0; i < challenge.options().size(); i++) {
			OptionDoc option = challenge.options().get(i);
			jdbc.sql("""
					insert into challenge_option (challenge_id, option_key, position, text, correct, explanation)
					values (:challenge, :key, :position, :text, :correct, :explanation)
					""")
				.param("challenge", id)
				.param("key", option.key())
				.param("position", i + 1)
				.param("text", option.text().strip())
				.param("correct", option.correct())
				.param("explanation", option.explanation().strip())
				.update();
		}
		for (int i = 0; i < challenge.hints().size(); i++) {
			jdbc.sql("insert into challenge_hint (challenge_id, position, text) values (:challenge, :position, :text)")
				.param("challenge", id)
				.param("position", i + 1)
				.param("text", challenge.hints().get(i).strip())
				.update();
		}
		return id;
	}

	private UUID upsertLevel(LevelDoc level) {
		return jdbc.sql("""
				insert into level (slug, position, title, description, pass_score, exam_question_count)
				values (:slug, :position, :title, :description, :passScore, :count)
				on conflict (slug) do update set position = excluded.position, title = excluded.title,
				    description = excluded.description, pass_score = excluded.pass_score,
				    exam_question_count = excluded.exam_question_count, updated_at = now()
				returning id
				""")
			.param("slug", level.slug())
			.param("position", level.position())
			.param("title", level.title())
			.param("description", level.description())
			.param("passScore", level.passScore())
			.param("count", level.examQuestionCount())
			.query(UUID.class)
			.single();
	}

	private void upsertProject(UUID levelId, ProjectDoc project) {
		UUID id = jdbc.sql("""
				insert into project (level_id, slug, title, brief) values (:level, :slug, :title, :brief)
				on conflict (level_id) do update set slug = excluded.slug, title = excluded.title,
				    brief = excluded.brief, updated_at = now()
				returning id
				""")
			.param("level", levelId)
			.param("slug", project.slug())
			.param("title", project.title())
			.param("brief", project.brief().strip())
			.query(UUID.class)
			.single();
		jdbc.sql("delete from project_requirement where project_id = :id").param("id", id).update();
		jdbc.sql("delete from project_question where project_id = :id").param("id", id).update();
		for (int i = 0; i < project.requirements().size(); i++) {
			jdbc.sql("insert into project_requirement (project_id, position, text) values (:id, :position, :text)")
				.param("id", id)
				.param("position", i + 1)
				.param("text", project.requirements().get(i).strip())
				.update();
		}
		for (int i = 0; i < project.reflection().size(); i++) {
			jdbc.sql("insert into project_question (project_id, position, text) values (:id, :position, :text)")
				.param("id", id)
				.param("position", i + 1)
				.param("text", project.reflection().get(i).strip())
				.update();
		}
	}

	/**
	 * Questões de um questionário (owner = mission_id) ou de uma prova (owner = level_id). Mantêm o id
	 * entre versões (upsert por slug); removidas só são apagadas se ninguém as respondeu.
	 */
	private void replaceQuestions(String owner, UUID ownerId, List<QuestionDoc> questions) {
		List<String> slugs = new ArrayList<>();
		for (int i = 0; i < questions.size(); i++) {
			QuestionDoc question = questions.get(i);
			slugs.add(question.slug());
			UUID id = jdbc.sql("""
					insert into assessment_question (%1$s, slug, position, prompt, explanation)
					values (:owner, :slug, :position, :prompt, :explanation)
					on conflict (%1$s, slug) do update set position = excluded.position, prompt = excluded.prompt,
					    explanation = excluded.explanation
					returning id
					""".formatted(owner))
				.param("owner", ownerId)
				.param("slug", question.slug())
				.param("position", i + 1)
				.param("prompt", question.prompt().strip())
				.param("explanation", question.explanation().strip())
				.query(UUID.class)
				.single();
			jdbc.sql("delete from assessment_option where question_id = :id").param("id", id).update();
			for (int o = 0; o < question.options().size(); o++) {
				var option = question.options().get(o);
				jdbc.sql("""
						insert into assessment_option (question_id, option_key, position, text, correct)
						values (:question, :key, :position, :text, :correct)
						""")
					.param("question", id)
					.param("key", option.key())
					.param("position", o + 1)
					.param("text", option.text().strip())
					.param("correct", option.correct())
					.update();
			}
		}
		jdbc.sql("""
				delete from assessment_question q where q.%s = :owner and not (q.slug = any(:slugs))
				  and not exists (select 1 from assessment_answer a where a.question_id = q.id)
				""".formatted(owner))
			.param("owner", ownerId)
			.param("slugs", slugs.toArray(String[]::new))
			.update();
	}

	/**
	 * Missões das trilhas presentes no conteúdo que não existem mais nos arquivos são arquivadas,
	 * nunca apagadas: o progresso dos usuários continua apontando para elas.
	 */
	private int archiveMissingMissions(ContentBundle bundle, List<UUID> importedMissions) {
		return jdbc.sql("""
				update mission m set status = 'ARCHIVED', updated_at = now()
				from learning_concept c join learning_track t on t.id = c.track_id
				where m.concept_id = c.id and t.slug = any(:tracks) and m.status <> 'ARCHIVED'
				  and not (m.id = any(:imported))
				""")
			.param("tracks", bundle.catalog().tracks().stream().map(TrackDoc::slug).toArray(String[]::new))
			.param("imported", importedMissions.toArray(UUID[]::new))
			.update();
	}

}
