package dev.devquest.content;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;

import dev.devquest.catalog.domain.ContentStatus;
import dev.devquest.catalog.domain.ValidationStatus;
import dev.devquest.content.ContentBundle.MissionFile;
import dev.devquest.content.ContentDocuments.ChallengeDoc;
import dev.devquest.content.ContentDocuments.ConceptDoc;
import dev.devquest.content.ContentDocuments.LevelDoc;
import dev.devquest.content.ContentDocuments.MissionDoc;
import dev.devquest.content.ContentDocuments.QuestionDoc;
import dev.devquest.content.ContentDocuments.SourceDoc;
import dev.devquest.content.ContentDocuments.StepDoc;
import dev.devquest.learning.domain.ClaimKind;
import dev.devquest.learning.domain.StepKind;
import jakarta.validation.Validator;

import org.springframework.stereotype.Component;

/**
 * Regras que o conteúdo precisa cumprir antes de chegar ao banco. Devolve todos os
 * problemas de uma vez, cada um com o arquivo e o item afetados.
 */
@Component
public class ContentValidator {

	private static final Set<StepKind> STEPS_WITH_CHALLENGE = Set.of(StepKind.EXPERIMENT, StepKind.CHALLENGE);

	/** Todo conteúdo publicado termina com questionário. */
	private static final int MIN_QUIZ_QUESTIONS = 3;

	private final Validator validator;

	public ContentValidator(Validator validator) {
		this.validator = validator;
	}

	public List<String> validate(ContentBundle bundle) {
		List<String> errors = new ArrayList<>();
		constraints("catalog.yaml", bundle.catalog(), errors);
		bundle.levels().forEach(l -> constraints("levels.yaml[" + l.slug() + "]", l, errors));
		bundle.sources().forEach(s -> constraints("sources.yaml[" + s.slug() + "]", s, errors));
		bundle.missions().forEach(m -> constraints(m.file(), m.mission(), errors));
		if (!errors.isEmpty()) {
			// Referências cruzadas pressupõem documentos estruturalmente válidos.
			return errors;
		}

		Set<String> tracks = uniqueSlugs("catalog.yaml: trilha", bundle.catalog().tracks().stream().map(t -> t.slug()).toList(), errors);
		Set<String> concepts = uniqueSlugs("catalog.yaml: conceito",
				bundle.catalog().concepts().stream().map(ConceptDoc::slug).toList(), errors);
		Map<String, SourceDoc> sources = bundle.sources().stream()
			.collect(Collectors.toMap(SourceDoc::slug, Function.identity(), (a, b) -> a));
		uniqueSlugs("sources.yaml: fonte", bundle.sources().stream().map(SourceDoc::slug).toList(), errors);
		uniqueSlugs("missões: missão", bundle.missions().stream().map(m -> m.mission().slug()).toList(), errors);

		for (ConceptDoc concept : bundle.catalog().concepts()) {
			String where = "catalog.yaml[" + concept.slug() + "]";
			if (!tracks.contains(concept.track())) {
				errors.add(where + ": trilha desconhecida '" + concept.track() + "'");
			}
			concept.prerequisites().forEach(p -> {
				if (!concepts.contains(p.concept()) || p.concept().equals(concept.slug())) {
					errors.add(where + ": pré-requisito inválido '" + p.concept() + "'");
				}
			});
			concept.sources().stream()
				.filter(s -> !sources.containsKey(s))
				.forEach(s -> errors.add(where + ": fonte desconhecida '" + s + "'"));
		}

		Set<String> levels = uniqueSlugs("levels.yaml: nível", bundle.levels().stream().map(LevelDoc::slug).toList(), errors);
		uniqueSlugs("levels.yaml: posição", bundle.levels().stream().map(l -> String.valueOf(l.position())).toList(), errors);
		for (LevelDoc level : bundle.levels()) {
			String where = "levels.yaml[" + level.slug() + "]";
			if (level.exam().size() < level.examQuestionCount()) {
				errors.add(where + ": o banco da prova tem " + level.exam().size() + " questões; a prova sorteia "
						+ level.examQuestionCount());
			}
			validateQuestions(where + ": prova", level.exam(), errors);
		}

		bundle.missions().forEach(m -> validateMission(m, concepts, levels, sources, errors));
		return errors;
	}

	private void validateMission(MissionFile file, Set<String> concepts, Set<String> levels,
			Map<String, SourceDoc> sources, List<String> errors) {
		MissionDoc mission = file.mission();
		String where = file.file();
		if (!concepts.contains(mission.concept())) {
			errors.add(where + ": conceito desconhecido '" + mission.concept() + "'");
		}
		if (!levels.contains(mission.level())) {
			errors.add(where + ": nível desconhecido '" + mission.level() + "'");
		}
		if (mission.status() == ContentStatus.PUBLISHED && mission.quiz().size() < MIN_QUIZ_QUESTIONS) {
			errors.add(where + ": aula publicada precisa de questionário com ao menos " + MIN_QUIZ_QUESTIONS + " questões");
		}
		validateQuestions(where + ": questionário", mission.quiz(), errors);
		Set<String> references = new HashSet<>(mission.references());
		references.stream()
			.filter(r -> !sources.containsKey(r))
			.forEach(r -> errors.add(where + ": referência desconhecida '" + r + "'"));

		if (mission.status() == ContentStatus.PUBLISHED) {
			if (references.isEmpty()) {
				errors.add(where + ": missão publicada precisa de ao menos uma referência");
			}
			references.stream()
				.filter(sources::containsKey)
				.filter(r -> sources.get(r).validation() != ValidationStatus.VERIFIED)
				.forEach(r -> errors.add(where + ": missão publicada cita fonte não verificada '" + r + "'"));
		}

		validateStepOrder(where, mission.steps(), errors);

		Map<String, ChallengeDoc> challenges = mission.challenges().stream()
			.collect(Collectors.toMap(ChallengeDoc::slug, Function.identity(), (a, b) -> a));
		uniqueSlugs(where + ": desafio", mission.challenges().stream().map(ChallengeDoc::slug).toList(), errors);
		List<String> usedChallenges = new ArrayList<>();

		for (int i = 0; i < mission.steps().size(); i++) {
			StepDoc step = mission.steps().get(i);
			String stepWhere = where + ": etapa " + (i + 1) + " (" + step.kind() + ")";
			if (step.claim() == ClaimKind.FACT && step.sources().isEmpty()) {
				errors.add(stepWhere + ": conteúdo marcado como FACT precisa citar fontes");
			}
			step.sources().stream()
				.filter(s -> !references.contains(s))
				.forEach(s -> errors.add(stepWhere + ": fonte '" + s + "' não está nas referências da missão"));
			if (STEPS_WITH_CHALLENGE.contains(step.kind())) {
				if (step.challenge() == null || !challenges.containsKey(step.challenge())) {
					errors.add(stepWhere + ": precisa apontar para um desafio da missão");
				}
				else {
					usedChallenges.add(step.challenge());
				}
			}
			else if (step.challenge() != null) {
				errors.add(stepWhere + ": só etapas EXPERIMENT e CHALLENGE podem ter desafio");
			}
		}

		for (ChallengeDoc challenge : mission.challenges()) {
			String challengeWhere = where + ": desafio '" + challenge.slug() + "'";
			long uses = usedChallenges.stream().filter(challenge.slug()::equals).count();
			if (uses != 1) {
				errors.add(challengeWhere + ": deve ser usado por exatamente uma etapa (usado " + uses + "x)");
			}
			if (challenge.options().size() < 2) {
				errors.add(challengeWhere + ": precisa de ao menos duas alternativas");
			}
			if (challenge.options().stream().noneMatch(o -> o.correct())) {
				errors.add(challengeWhere + ": precisa de ao menos uma alternativa correta");
			}
			uniqueSlugs(challengeWhere + ": alternativa", challenge.options().stream().map(o -> o.key()).toList(), errors);
		}
	}

	private static void validateQuestions(String where, List<QuestionDoc> questions, List<String> errors) {
		uniqueSlugs(where + ": questão", questions.stream().map(QuestionDoc::slug).toList(), errors);
		for (QuestionDoc question : questions) {
			long correct = question.options().stream().filter(o -> o.correct()).count();
			if (correct != 1) {
				errors.add(where + ": questão '" + question.slug() + "' precisa de exatamente uma alternativa correta");
			}
			uniqueSlugs(where + ": questão '" + question.slug() + "': alternativa",
					question.options().stream().map(o -> o.key()).toList(), errors);
		}
	}

	/**
	 * Todas as etapas pedagógicas aparecem, na ordem de {@link StepKind}; um tipo pode se repetir.
	 */
	private static void validateStepOrder(String where, List<StepDoc> steps, List<String> errors) {
		List<StepKind> kinds = steps.stream().map(StepDoc::kind).toList();
		for (int i = 1; i < kinds.size(); i++) {
			if (kinds.get(i).ordinal() < kinds.get(i - 1).ordinal()) {
				errors.add(where + ": etapa " + (i + 1) + " (" + kinds.get(i) + ") está fora da ordem pedagógica");
			}
		}
		Arrays.stream(StepKind.values())
			.filter(kind -> !kinds.contains(kind))
			.forEach(kind -> errors.add(where + ": falta a etapa " + kind));
	}

	private void constraints(String where, Object document, List<String> errors) {
		validator.validate(document)
			.forEach(v -> errors.add(where + ": " + v.getPropertyPath() + " " + v.getMessage()));
	}

	private static Set<String> uniqueSlugs(String what, List<String> slugs, List<String> errors) {
		Set<String> seen = new HashSet<>();
		slugs.stream().filter(s -> !seen.add(s)).distinct().forEach(s -> errors.add(what + " duplicado '" + s + "'"));
		return seen;
	}

}
