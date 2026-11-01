package dev.devquest.levels.application;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

/**
 * Uma tentativa de questionário ou prova. Antes da entrega, as questões vêm sem gabarito;
 * depois, cada questão traz a resposta escolhida, a correta e a explicação.
 */
public record AttemptView(UUID id, Kind kind, boolean submitted, BigDecimal score, Boolean passed,
		BigDecimal passScore, List<QuestionView> questions) {

	public enum Kind {
		QUIZ, EXAM
	}

	public record QuestionView(UUID id, String prompt, List<OptionView> options, String chosen, String correctOption,
			String explanation) {
	}

	public record OptionView(String key, String text) {
	}

}
