package dev.devquest.levels.application;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

import dev.devquest.levels.application.JourneyView.LevelView;
import dev.devquest.levels.application.JourneyView.StepStatus;
import dev.devquest.shared.error.ConflictException;
import dev.devquest.shared.error.InvalidInputException;
import dev.devquest.shared.error.NotFoundException;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Projeto do nível. Nesta versão não executamos código enviado: a entrega é o link do repositório,
 * a confirmação de cada requisito e respostas escritas sobre as decisões tomadas.
 */
@Service
public class ProjectService {

	private static final int MIN_ANSWER_LENGTH = 40;

	private final JdbcClient jdbc;

	private final JourneyService journey;

	ProjectService(JdbcClient jdbc, JourneyService journey) {
		this.jdbc = jdbc;
		this.journey = journey;
	}

	public record ProjectDetail(UUID id, String title, String brief, List<String> requirements, List<String> questions,
			StepStatus status, Submission submission) {
	}

	public record Submission(String repoUrl, List<String> answers, Instant submittedAt) {
	}

	private record ProjectRow(UUID id, String title, String brief) {
	}

	@Transactional(readOnly = true)
	public ProjectDetail get(UUID userId, UUID levelId) {
		LevelView level = journey.level(userId, levelId);
		if (level.project() == null) {
			throw new NotFoundException("Este nível não tem projeto.");
		}
		ProjectRow project = jdbc.sql("select id, title, brief from project where level_id = :level")
			.param("level", levelId)
			.query(ProjectRow.class)
			.single();
		List<String> requirements = jdbc.sql("select text from project_requirement where project_id = :id order by position")
			.param("id", project.id())
			.query(String.class)
			.list();
		List<String> questions = jdbc.sql("select text from project_question where project_id = :id order by position")
			.param("id", project.id())
			.query(String.class)
			.list();
		Submission submission = jdbc.sql("""
				select id, repo_url, submitted_at from project_submission where user_id = :user and project_id = :project
				""")
			.param("user", userId)
			.param("project", project.id())
			.query((rs, n) -> new Submission(rs.getString("repo_url"),
					jdbc.sql("select answer from project_submission_answer where submission_id = :id order by position")
						.param("id", rs.getObject("id", UUID.class))
						.query(String.class)
						.list(),
					rs.getTimestamp("submitted_at").toInstant()))
			.optional()
			.orElse(null);
		return new ProjectDetail(project.id(), project.title(), project.brief(), requirements, questions,
				level.project().status(), submission);
	}

	@Transactional
	public ProjectDetail submit(UUID userId, UUID levelId, String repoUrl, List<Integer> confirmed, List<String> answers) {
		ProjectDetail project = get(userId, levelId);
		if (project.status() == StepStatus.LOCKED) {
			throw new ConflictException("O projeto abre depois da aprovação na prova final do nível.");
		}
		String url = repoUrl == null ? "" : repoUrl.trim();
		if (!url.matches("https://\\S+")) {
			throw new InvalidInputException("repoUrl", "Informe o link do repositório começando com https://");
		}
		for (int position = 1; position <= project.requirements().size(); position++) {
			if (confirmed == null || !confirmed.contains(position)) {
				throw new InvalidInputException("requirements", "Confirme todos os requisitos antes de entregar.");
			}
		}
		if (answers == null || answers.size() != project.questions().size()) {
			throw new InvalidInputException("answers", "Responda todas as perguntas de reflexão.");
		}
		for (String answer : answers) {
			if (answer == null || answer.trim().length() < MIN_ANSWER_LENGTH) {
				throw new InvalidInputException("answers",
						"Cada resposta precisa de pelo menos " + MIN_ANSWER_LENGTH + " caracteres: explique suas decisões.");
			}
		}

		UUID submissionId = jdbc.sql("""
				insert into project_submission (id, user_id, project_id, repo_url) values (:id, :user, :project, :url)
				on conflict (user_id, project_id) do update set repo_url = excluded.repo_url, submitted_at = now()
				returning id
				""")
			.param("id", UUID.randomUUID())
			.param("user", userId)
			.param("project", project.id())
			.param("url", url)
			.query(UUID.class)
			.single();
		jdbc.sql("delete from project_submission_answer where submission_id = :id").param("id", submissionId).update();
		for (int i = 0; i < answers.size(); i++) {
			jdbc.sql("insert into project_submission_answer (submission_id, position, answer) values (:id, :position, :answer)")
				.param("id", submissionId)
				.param("position", i + 1)
				.param("answer", answers.get(i).trim())
				.update();
		}
		return get(userId, levelId);
	}

}
