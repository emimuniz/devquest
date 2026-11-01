package dev.devquest.levels.application;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

/**
 * A jornada de um usuário: níveis em ordem e o próximo passo recomendado.
 */
public record JourneyView(List<LevelView> levels, NextStep next) {

	public enum LevelStatus {
		LOCKED, IN_PROGRESS, COMPLETED
	}

	public enum StepStatus {
		LOCKED, AVAILABLE, DONE
	}

	public record LevelView(UUID id, int position, String title, String description, BigDecimal passScore,
			LevelStatus status, List<LessonView> lessons, ExamView exam, ProjectView project) {
	}

	/** Aula do nível; {@code quizBestScore} é nulo enquanto o questionário não foi entregue. */
	public record LessonView(UUID missionId, String title, boolean completed, BigDecimal quizBestScore) {
	}

	public record ExamView(StepStatus status, BigDecimal bestScore, int attempts, int questionCount) {
	}

	public record ProjectView(UUID id, String title, StepStatus status) {
	}

	public enum NextStepType {
		LESSON, EXAM, PROJECT, DONE
	}

	public record NextStep(NextStepType type, UUID levelId, UUID missionId) {
	}

}
