package dev.devquest.shared.security;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.context.SecurityContextHolderStrategy;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.stereotype.Component;

/**
 * Estabelece a sessão autenticada a partir de um controller (login e cadastro via JSON).
 */
@Component
public class SessionLogin {

	private final SecurityContextHolderStrategy strategy = SecurityContextHolder.getContextHolderStrategy();

	private final SecurityContextRepository repository;

	SessionLogin(SecurityContextRepository repository) {
		this.repository = repository;
	}

	public void establish(Authentication authentication, HttpServletRequest request, HttpServletResponse response) {
		// Evita fixação de sessão: um id de sessão anterior ao login nunca passa a ser autenticado.
		if (request.getSession(false) != null) {
			request.changeSessionId();
		}
		SecurityContext context = strategy.createEmptyContext();
		context.setAuthentication(authentication);
		strategy.setContext(context);
		repository.saveContext(context, request, response);
	}

}
