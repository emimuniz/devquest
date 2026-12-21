package dev.devquest.levels.application;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.function.Function;
import java.util.stream.Collectors;

import dev.devquest.levels.application.AttemptView.Kind;
import dev.devquest.levels.application.AttemptView.OptionView;
import dev.devquest.levels.application.AttemptView.QuestionView;
import dev.devquest.levels.application.JourneyView.LevelView;
import dev.devquest.levels.application.JourneyView.StepStatus;
import dev.devquest.shared.error.ConflictException;
import dev.devquest.shared.error.InvalidInputException;
import dev.devquest.shared.error.NotFoundException;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Questionários (fim de cada aula) e provas finais (fim de cada nível), corrigidos no servidor.
 * Nota de 0 a 10 com uma casa decimal. Pode-se refazer sem limite; a prova sorteia de novo,
 * priorizando questões que não caíram na tentativa anterior.
 */
@Service
public class AssessmentService {

	/** Referência para o questionário (o questionário não bloqueia; a prova sim). */
	private static final BigDecimal QUIZ_PASS_SCORE = new BigDecimal("7.0");

	private final JdbcClient jdbc;

	private final JourneyService journey;

	AssessmentService(JdbcClient jdbc, JourneyService journey) {
		this.jdbc = jdbc;
		this.journey = journey;
	}

	private record AttemptRow(UUID id, Kind kind, UUID missionId, UUID levelId, UUID[] questionIds, BigDecimal score,
			Boolean passed, boolean submitted) {
	}

	/** O driver devolve uuid[] como java.sql.Array; o mapeamento automático de records não o converte. */
	private static AttemptRow mapAttempt(ResultSet rs, int row) throws SQLException {
		BigDecimal score = rs.getBigDecimal("score");
		Object passed = rs.getObject("passed");
		return new AttemptRow(rs.getObject("id", UUID.class), Kind.valueOf(rs.getString("kind")),
				rs.getObject("mission_id", UUID.class), rs.getObject("level_id", UUID.class),
				(UUID[]) rs.getArray("question_ids").getArray(), score, (Boolean) passed, rs.getBoolean("submitted"));
	}

	private record OptionRow(UUID questionId, String key, String text, boolean correct) {
	}

	private record QuestionRow(UUID id, String prompt, String explanation) {
	}

	/** Última tentativa do questionário da aula (ou nada, se nunca foi aberto). */
	@Transactional(readOnly = true)
	public Optional<AttemptView> latestQuiz(UUID userId, UUID missionId) {
		return latest(userId, "mission_id", missionId).map(a -> view(a, QUIZ_PASS_SCORE));
	}

	@Transactional
	public AttemptView startQuiz(UUID userId, UUID missionId) {
		boolean started = jdbc.sql("select exists (select 1 from user_mission where user_id = :user and mission_id = :mission)")
			.param("user", userId)
			.param("mission", missionId)
			.query(Boolean.class)
			.single();
		if (!started) {
			throw new ConflictException("Comece a aula antes de abrir o questionário.");
		}
		Optional<AttemptRow> open = latest(userId, "mission_id", missionId).filter(a -> !a.submitted());
		if (open.isPresent()) {
			return view(open.get(), QUIZ_PASS_SCORE);
		}
		List<UUID> questions = jdbc.sql("select id from assessment_question where mission_id = :mission order by position")
			.param("mission", missionId)
			.query(UUID.class)
			.list();
		if (questions.isEmpty()) {
			throw new NotFoundException("Esta aula não tem questionário.");
		}
		return view(insertAttempt(userId, Kind.QUIZ, "mission_id", missionId, questions), QUIZ_PASS_SCORE);
	}

	@Transactional(readOnly = true)
	public Optional<AttemptView> latestExam(UUID userId, UUID levelId) {
		LevelView level = journey.level(userId, levelId);
		return latest(userId, "level_id", levelId).map(a -> view(a, level.passScore()));
	}

	@Transactional
	public AttemptView startExam(UUID userId, UUID levelId) {
		LevelView level = journey.level(userId, levelId);
		if (level.exam().status() == StepStatus.LOCKED) {
			throw new ConflictException("A prova abre quando todas as aulas do nível estiverem concluídas.");
		}
		Optional<AttemptRow> latest = latest(userId, "level_id", levelId);
		if (latest.isPresent() && !latest.get().submitted()) {
			return view(latest.get(), level.passScore());
		}
		UUID[] previous = latest.map(AttemptRow::questionIds).orElse(new UUID[0]);
		List<UUID> questions = jdbc.sql("""
				select id from assessment_question where level_id = :level
				order by (id = any(:previous)), random()
				limit :count
				""")
			.param("level", levelId)
			.param("previous", previous)
			.param("count", level.exam().questionCount())
			.query(UUID.class)
			.list();
		return view(insertAttempt(userId, Kind.EXAM, "level_id", levelId, questions), level.passScore());
	}

	/**
	 * Corrige a tentativa. Exige resposta para todas as questões; só o dono da tentativa pode entregar.
	 */
	@Transactional
	public AttemptView submit(UUID userId, UUID attemptId, Map<UUID, String> answers) {
		AttemptRow attempt = find(userId, attemptId);
		if (attempt.submitted()) {
			throw new ConflictException("Esta tentativa já foi entregue. Para tentar de novo, comece outra.");
		}
		Map<UUID, List<OptionRow>> options = options(attempt.questionIds());
		long unanswered = Arrays.stream(attempt.questionIds()).filter(q -> !answers.containsKey(q)).count();
		if (unanswered > 0) {
			throw new InvalidInputException("answers", "Responda todas as questões antes de entregar ("
					+ unanswered + (unanswered == 1 ? " em branco)." : " em branco)."));
		}

		int correct = 0;
		for (UUID questionId : attempt.questionIds()) {
			String chosen = answers.get(questionId);
			OptionRow option = options.get(questionId)
				.stream()
				.filter(o -> o.key().equals(chosen))
				.findFirst()
				.orElseThrow(() -> new InvalidInputException("answers", "Alternativa inválida."));
			if (option.correct()) {
				correct++;
			}
			jdbc.sql("""
					insert into assessment_answer (attempt_id, question_id, option_key, correct)
					values (:attempt, :question, :key, :correct)
					""")
				.param("attempt", attemptId)
				.param("question", questionId)
				.param("key", chosen)
				.param("correct", option.correct())
				.update();
		}

		BigDecimal passScore = passScore(attempt);
		BigDecimal score = BigDecimal.valueOf(correct * 10.0 / attempt.questionIds().length).setScale(1, RoundingMode.HALF_UP);
		jdbc.sql("update assessment_attempt set score = :score, passed = :passed, submitted_at = now() where id = :id")
			.param("score", score)
			.param("passed", score.compareTo(passScore) >= 0)
			.param("id", attemptId)
			.update();
		return view(find(userId, attemptId), passScore);
	}

	@Transactional(readOnly = true)
	public AttemptView get(UUID userId, UUID attemptId) {
		AttemptRow attempt = find(userId, attemptId);
		return view(attempt, passScore(attempt));
	}

	/** O questionário entregue é requisito para concluir a aula. */
	@Transactional(readOnly = true)
	public boolean quizSubmittedOrNotRequired(UUID userId, UUID missionId) {
		return jdbc.sql("""
				select not exists (select 1 from assessment_question where mission_id = :mission)
				    or exists (select 1 from assessment_attempt
				               where user_id = :user and mission_id = :mission and submitted_at is not null)
				""").param("user", userId).param("mission", missionId).query(Boolean.class).single();
	}

	private BigDecimal passScore(AttemptRow attempt) {
		if (attempt.kind() == Kind.QUIZ) {
			return QUIZ_PASS_SCORE;
		}
		return jdbc.sql("select pass_score from level where id = :id").param("id", attempt.levelId()).query(BigDecimal.class).single();
	}

	private Optional<AttemptRow> latest(UUID userId, String owner, UUID ownerId) {
		return jdbc.sql(SELECT_ATTEMPT + " where user_id = :user and %s = :owner order by started_at desc limit 1".formatted(owner))
			.param("user", userId)
			.param("owner", ownerId)
			.query(AssessmentService::mapAttempt)
			.optional();
	}

	/** Tentativas de outra pessoa respondem 404, sem revelar que existem. */
	private AttemptRow find(UUID userId, UUID attemptId) {
		return jdbc.sql(SELECT_ATTEMPT + " where id = :id and user_id = :user")
			.param("id", attemptId)
			.param("user", userId)
			.query(AssessmentService::mapAttempt)
			.optional()
			.orElseThrow(() -> new NotFoundException("Tentativa não encontrada."));
	}

	private static final String SELECT_ATTEMPT = """
			select id, kind, mission_id, level_id, question_ids, score, passed, submitted_at is not null as submitted
			from assessment_attempt""";

	private AttemptRow insertAttempt(UUID userId, Kind kind, String owner, UUID ownerId, List<UUID> questions) {
		UUID id = UUID.randomUUID();
		jdbc.sql("insert into assessment_attempt (id, user_id, kind, %s, question_ids) values (:id, :user, :kind, :owner, :questions)"
			.formatted(owner))
			.param("id", id)
			.param("user", userId)
			.param("kind", kind.name())
			.param("owner", ownerId)
			.param("questions", questions.toArray(UUID[]::new))
			.update();
		return find(userId, id);
	}

	private Map<UUID, List<OptionRow>> options(UUID[] questionIds) {
		return jdbc.sql("""
				select question_id, option_key as key, text, correct from assessment_option
				where question_id = any(:ids) order by position
				""")
			.param("ids", questionIds)
			.query(OptionRow.class)
			.list()
			.stream()
			.collect(Collectors.groupingBy(OptionRow::questionId));
	}

	private AttemptView view(AttemptRow attempt, BigDecimal passScore) {
		Map<UUID, QuestionRow> questions = jdbc.sql("select id, prompt, explanation from assessment_question where id = any(:ids)")
			.param("ids", attempt.questionIds())
			.query(QuestionRow.class)
			.list()
			.stream()
			.collect(Collectors.toMap(QuestionRow::id, Function.identity()));
		Map<UUID, List<OptionRow>> options = options(attempt.questionIds());
		Map<UUID, String> chosen = attempt.submitted() ? jdbc.sql("""
				select question_id, option_key from assessment_answer where attempt_id = :id
				""").param("id", attempt.id())
			.query((rs, n) -> Map.entry(rs.getObject("question_id", UUID.class), rs.getString("option_key")))
			.list()
			.stream()
			.collect(Collectors.toMap(Map.Entry::getKey, Map.Entry::getValue)) : Map.of();

		List<QuestionView> views = Arrays.stream(attempt.questionIds()).filter(questions::containsKey).map(id -> {
			List<OptionRow> questionOptions = options.getOrDefault(id, List.of());
			String correct = attempt.submitted()
					? questionOptions.stream().filter(OptionRow::correct).map(OptionRow::key).findFirst().orElse(null)
					: null;
			return new QuestionView(id, questions.get(id).prompt(),
					questionOptions.stream().map(o -> new OptionView(o.key(), o.text())).toList(), chosen.get(id), correct,
					attempt.submitted() ? questions.get(id).explanation() : null);
		}).toList();
		return new AttemptView(attempt.id(), attempt.kind(), attempt.submitted(), attempt.score(), attempt.passed(),
				passScore, views);
	}

}
