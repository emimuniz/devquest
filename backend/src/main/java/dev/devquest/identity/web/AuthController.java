package dev.devquest.identity.web;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import dev.devquest.identity.application.ProfileService;
import dev.devquest.identity.application.RegistrationService;
import dev.devquest.identity.domain.TechnicalLevel;
import dev.devquest.shared.security.AuthenticatedUser;
import dev.devquest.shared.security.SessionLogin;

import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
class AuthController {

	private final RegistrationService registration;

	private final ProfileService profiles;

	private final AuthenticationManager authenticationManager;

	private final SessionLogin sessionLogin;

	AuthController(RegistrationService registration, ProfileService profiles,
			AuthenticationManager authenticationManager, SessionLogin sessionLogin) {
		this.registration = registration;
		this.profiles = profiles;
		this.authenticationManager = authenticationManager;
		this.sessionLogin = sessionLogin;
	}

	/**
	 * Garante que o cookie XSRF-TOKEN exista antes do primeiro POST do frontend.
	 */
	@GetMapping("/csrf")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	void csrf(CsrfToken token) {
		token.getToken();
	}

	@PostMapping("/register")
	@ResponseStatus(HttpStatus.CREATED)
	MeResponse register(@Valid @RequestBody RegisterRequest body, HttpServletRequest request,
			HttpServletResponse response) {
		AuthenticatedUser user = registration.register(body.email(), body.password(), body.displayName(),
				body.technicalLevel());
		sessionLogin.establish(UsernamePasswordAuthenticationToken.authenticated(user, null, user.getAuthorities()),
				request, response);
		return MeResponse.of(user, profiles.get(user.id()));
	}

	@PostMapping("/login")
	MeResponse login(@Valid @RequestBody LoginRequest body, HttpServletRequest request, HttpServletResponse response) {
		Authentication authentication = authenticationManager
			.authenticate(UsernamePasswordAuthenticationToken.unauthenticated(body.email(), body.password()));
		sessionLogin.establish(authentication, request, response);
		AuthenticatedUser user = (AuthenticatedUser) authentication.getPrincipal();
		return MeResponse.of(user, profiles.get(user.id()));
	}

	record RegisterRequest(
			@NotBlank(message = "Informe seu e-mail.") @Email(message = "E-mail inválido.") @Size(max = 254) String email,
			@NotBlank(message = "Informe uma senha.") @Size(min = 10, max = 72,
					message = "A senha deve ter entre 10 e 72 caracteres.") String password,
			@NotBlank(message = "Informe como quer ser chamado.") @Size(max = 80,
					message = "Use no máximo 80 caracteres.") String displayName,
			@NotNull(message = "Escolha seu nível.") TechnicalLevel technicalLevel) {
	}

	record LoginRequest(@NotBlank(message = "Informe seu e-mail.") String email,
			@NotBlank(message = "Informe sua senha.") String password) {
	}

}
