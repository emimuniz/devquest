package dev.devquest.shared.error;

/**
 * Entrada inválida detectada por uma regra da aplicação (e não por Bean Validation).
 */
public class InvalidInputException extends RuntimeException {

	private final String field;

	public InvalidInputException(String field, String message) {
		super(message);
		this.field = field;
	}

	public String field() {
		return field;
	}

}
