package dev.devquest.learning.web;

import java.util.UUID;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;

import dev.devquest.learning.application.ChallengeService;
import dev.devquest.learning.application.ChallengeView;
import dev.devquest.shared.security.AuthenticatedUser;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/challenges/{id}")
class ChallengeController {

	private final ChallengeService challenges;

	ChallengeController(ChallengeService challenges) {
		this.challenges = challenges;
	}

	@GetMapping
	ChallengeView get(@AuthenticationPrincipal AuthenticatedUser user, @PathVariable UUID id) {
		return challenges.view(user.id(), id);
	}

	@PostMapping("/hints")
	ChallengeView hint(@AuthenticationPrincipal AuthenticatedUser user, @PathVariable UUID id) {
		return challenges.revealHint(user.id(), id);
	}

	@PostMapping("/attempts")
	ChallengeView answer(@AuthenticationPrincipal AuthenticatedUser user, @PathVariable UUID id,
			@Valid @RequestBody AnswerRequest body) {
		return challenges.answer(user.id(), id, body.option());
	}

	/** "Não sei": mostra a solução comentada sem exigir tentativa prévia. */
	@PostMapping("/solution")
	ChallengeView solution(@AuthenticationPrincipal AuthenticatedUser user, @PathVariable UUID id) {
		return challenges.revealSolution(user.id(), id);
	}

	record AnswerRequest(@NotBlank(message = "Escolha uma alternativa.") String option) {
	}

}
