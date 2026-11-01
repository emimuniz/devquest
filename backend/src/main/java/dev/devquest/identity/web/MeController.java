package dev.devquest.identity.web;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import dev.devquest.identity.application.ProfileService;
import dev.devquest.identity.domain.ProgrammingLanguage;
import dev.devquest.identity.domain.TechnicalLevel;
import dev.devquest.shared.security.AuthenticatedUser;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Só existe "/me": nenhum endpoint de perfil aceita um id de usuário vindo do cliente.
 */
@RestController
@RequestMapping("/api/me")
class MeController {

	private final ProfileService profiles;

	MeController(ProfileService profiles) {
		this.profiles = profiles;
	}

	@GetMapping
	MeResponse me(@AuthenticationPrincipal AuthenticatedUser user) {
		return MeResponse.of(user, profiles.get(user.id()));
	}

	@PutMapping("/profile")
	MeResponse updateProfile(@AuthenticationPrincipal AuthenticatedUser user,
			@Valid @RequestBody UpdateProfileRequest body) {
		return MeResponse.of(user, profiles.update(user.id(), body.displayName(), body.technicalLevel(),
				body.preferredLanguage(), body.dailyMinutes(), body.goals()));
	}

	record UpdateProfileRequest(
			@NotBlank(message = "Informe como quer ser chamado.") @Size(max = 80,
					message = "Use no máximo 80 caracteres.") String displayName,
			@NotNull(message = "Escolha seu nível.") TechnicalLevel technicalLevel,
			@NotNull(message = "Escolha uma linguagem.") ProgrammingLanguage preferredLanguage,
			@Min(value = 5, message = "Mínimo de 5 minutos.") @Max(value = 180,
					message = "Máximo de 180 minutos.") int dailyMinutes,
			@Size(max = 500, message = "Use no máximo 500 caracteres.") String goals) {
	}

}
