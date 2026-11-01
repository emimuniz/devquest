package dev.devquest.levels.application;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import dev.devquest.levels.application.JourneyView.ExamView;
import dev.devquest.levels.application.JourneyView.LessonView;
import dev.devquest.levels.application.JourneyView.LevelStatus;
import dev.devquest.levels.application.JourneyView.LevelView;
import dev.devquest.levels.application.JourneyView.NextStep;
import dev.devquest.levels.application.JourneyView.NextStepType;
import dev.devquest.levels.application.JourneyView.ProjectView;
import dev.devquest.levels.application.JourneyView.StepStatus;
import dev.devquest.shared.error.ConflictException;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Regras de progressão: o nível 1 está sempre aberto; cada nível seguinte abre quando o projeto do
 * anterior é entregue. Dentro do nível: aulas (com questionário) → prova (nota mínima) → projeto.
 */
@Service
public class JourneyService {

	private final JdbcClient jdbc;

	JourneyService(JdbcClient jdbc) {
		this.jdbc = jdbc;
	}

	private record LevelRow(UUID id, int position, String title, String description, BigDecimal passScore,
			int examQuestionCount, UUID projectId, String projectTitle) {
	}

	private record LessonRow(UUID missionId, String title, boolean completed, BigDecimal quizBestScore,
			boolean inProgress) {
	}

	@Transactional(readOnly = true)
	public JourneyView journey(UUID userId) {
		List<LevelView> levels = new ArrayList<>();
		NextStep next = new NextStep(NextStepType.DONE, null, null);
		boolean previousCompleted = true;

		for (LevelRow level : levels()) {
			List<LessonRow> lessons = lessons(userId, level.id());
			boolean lessonsDone = lessons.stream().allMatch(LessonRow::completed);
			ExamSummary exam = examSummary(userId, level.id(), level.passScore());
			boolean projectSubmitted = level.projectId() != null && projectSubmitted(userId, level.projectId());

			LevelStatus status = !previousCompleted ? LevelStatus.LOCKED
					: projectSubmitted ? LevelStatus.COMPLETED : LevelStatus.IN_PROGRESS;
			StepStatus examStatus = status == LevelStatus.LOCKED || !lessonsDone ? StepStatus.LOCKED
					: exam.passed() ? StepStatus.DONE : StepStatus.AVAILABLE;
			StepStatus projectStatus = projectSubmitted ? StepStatus.DONE
					: examStatus == StepStatus.DONE ? StepStatus.AVAILABLE : StepStatus.LOCKED;

			if (status == LevelStatus.IN_PROGRESS && next.type() == NextStepType.DONE) {
				next = nextInLevel(level.id(), lessons, examStatus);
			}

			levels.add(new LevelView(level.id(), level.position(), level.title(), level.description(),
					level.passScore(), status,
					lessons.stream().map(l -> new LessonView(l.missionId(), l.title(), l.completed(), l.quizBestScore())).toList(),
					new ExamView(examStatus, exam.bestScore(), exam.attempts(), level.examQuestionCount()),
					level.projectId() == null ? null : new ProjectView(level.projectId(), level.projectTitle(), projectStatus)));
			previousCompleted = status == LevelStatus.COMPLETED;
		}
		return new JourneyView(levels, next);
	}

	private static NextStep nextInLevel(UUID levelId, List<LessonRow> lessons, StepStatus examStatus) {
		Optional<LessonRow> lesson = lessons.stream()
			.filter(LessonRow::inProgress)
			.findFirst()
			.or(() -> lessons.stream().filter(l -> !l.completed()).findFirst());
		if (lesson.isPresent()) {
			return new NextStep(NextStepType.LESSON, levelId, lesson.get().missionId());
		}
		return new NextStep(examStatus == StepStatus.DONE ? NextStepType.PROJECT : NextStepType.EXAM, levelId, null);
	}

	/** Uma aula só pode ser iniciada se o nível dela estiver aberto. */
	@Transactional(readOnly = true)
	public void requireLevelOpenForMission(UUID userId, UUID missionId) {
		UUID levelId = jdbc.sql("select level_id from mission where id = :id")
			.param("id", missionId)
			.query(UUID.class)
			.optional()
			.orElse(null);
		if (levelId == null) {
			return;
		}
		LevelView level = level(userId, levelId);
		if (level.status() == LevelStatus.LOCKED) {
			throw new ConflictException("Esta aula é do Nível " + level.position()
					+ ". Conclua o nível anterior (aulas, prova e projeto) para liberá-la.");
		}
	}

	@Transactional(readOnly = true)
	public LevelView level(UUID userId, UUID levelId) {
		return journey(userId).levels()
			.stream()
			.filter(l -> l.id().equals(levelId))
			.findFirst()
			.orElseThrow(() -> new dev.devquest.shared.error.NotFoundException("Nível não encontrado."));
	}

	private List<LevelRow> levels() {
		return jdbc.sql("""
				select l.id, l.position, l.title, l.description, l.pass_score, l.exam_question_count,
				       p.id as project_id, p.title as project_title
				from level l left join project p on p.level_id = l.id
				order by l.position
				""").query(LevelRow.class).list();
	}

	private List<LessonRow> lessons(UUID userId, UUID levelId) {
		return jdbc.sql("""
				select m.id as mission_id, m.title,
				       coalesce(um.status = 'COMPLETED', false) as completed,
				       (select max(a.score) from assessment_attempt a
				        where a.user_id = :user and a.mission_id = m.id and a.submitted_at is not null) as quiz_best_score,
				       coalesce(um.status = 'IN_PROGRESS', false) as in_progress
				from mission m
				join learning_concept c on c.id = m.concept_id
				join learning_track t on t.id = c.track_id
				left join user_mission um on um.mission_id = m.id and um.user_id = :user
				where m.level_id = :level and m.status = 'PUBLISHED'
				order by t.position, c.position, m.position
				""").param("user", userId).param("level", levelId).query(LessonRow.class).list();
	}

	private record ExamSummary(BigDecimal bestScore, int attempts, boolean passed) {
	}

	private ExamSummary examSummary(UUID userId, UUID levelId, BigDecimal passScore) {
		return jdbc.sql("""
				select max(score) as best_score, count(*) as attempts from assessment_attempt
				where user_id = :user and level_id = :level and submitted_at is not null
				""")
			.param("user", userId)
			.param("level", levelId)
			.query((rs, n) -> {
				BigDecimal best = rs.getBigDecimal("best_score");
				return new ExamSummary(best, rs.getInt("attempts"), best != null && best.compareTo(passScore) >= 0);
			})
			.single();
	}

	private boolean projectSubmitted(UUID userId, UUID projectId) {
		return jdbc.sql("select exists (select 1 from project_submission where user_id = :user and project_id = :project)")
			.param("user", userId)
			.param("project", projectId)
			.query(Boolean.class)
			.single();
	}

}
