package dev.devquest.content;

import java.util.List;

public class ContentException extends RuntimeException {

	public ContentException(String message, Throwable cause) {
		super(message, cause);
	}

	public ContentException(List<String> errors) {
		super("Conteúdo inválido:\n - " + String.join("\n - ", errors));
	}

}
