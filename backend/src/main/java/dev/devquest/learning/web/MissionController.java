package dev.devquest.learning.web;

import java.util.List;
import java.util.UUID;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;

import dev.devquest.learning.application.MissionDetail;
import dev.devquest.learning.application.MissionService;
import dev.devquest.learning.application.MissionSummary;
import dev.devquest.learning.application.StepView;
import dev.devquest.shared.security.AuthenticatedUser;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/missions")
class MissionController {

	private final MissionService missions;

	MissionController(MissionService missions) {
		this.missions = missions;
	}

	@GetMapping("/{id}")
	MissionDetail get(@AuthenticationPrincipal AuthenticatedUser user, @PathVariable UUID id) {
		return missions.get(user.id(), id);
	}

	@PostMapping("/{id}/start")
	MissionSummary start(@AuthenticationPrincipal AuthenticatedUser user, @PathVariable UUID id) {
		return missions.start(user.id(), id);
	}

	@GetMapping("/{id}/steps")
	List<StepView> steps(@AuthenticationPrincipal AuthenticatedUser user, @PathVariable UUID id) {
		return missions.steps(user.id(), id);
	}

	@PutMapping("/{id}/progress")
	MissionSummary progress(@AuthenticationPrincipal AuthenticatedUser user, @PathVariable UUID id,
			@Valid @RequestBody ProgressRequest body) {
		return missions.moveTo(user.id(), id, body.step());
	}

	@PostMapping("/{id}/complete")
	MissionSummary complete(@AuthenticationPrincipal AuthenticatedUser user, @PathVariable UUID id) {
		return missions.complete(user.id(), id);
	}

	record ProgressRequest(@NotNull(message = "Informe a etapa.") Integer step) {
	}

}
