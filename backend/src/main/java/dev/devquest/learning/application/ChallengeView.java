package dev.devquest.learning.application;

import java.util.List;
import java.util.UUID;

import dev.devquest.learning.domain.ChallengeFormat;
import dev.devquest.learning.domain.Difficulty;

/**
 * O que o usuário pode ver de um desafio. Gabarito, explicações de todas as alternativas e solução
 * só aparecem em {@code resolution}, depois que ele acerta ou pede a solução.
 */
public record ChallengeView(UUID id, ChallengeFormat format, Difficulty difficulty, String objective, String prompt,
		List<OptionView> options, int hintsTotal, List<String> hints, List<AttemptView> attempts,
		ChallengeStatus status, Resolution resolution) {

	public record OptionView(String key, String text) {
	}

	/** Cada tentativa traz a explicação da alternativa escolhida: o feedback é imediato. */
	public record AttemptView(String option, boolean correct, String explanation, boolean afterSolution) {
	}

	public record Resolution(String criteria, String solution, String commonMistakes, List<OptionFeedback> options) {
	}

	public record OptionFeedback(String key, boolean correct, String explanation) {
	}

}
