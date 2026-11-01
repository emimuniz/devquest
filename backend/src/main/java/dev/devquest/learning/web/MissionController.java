package dev.devquest.learning.web;

import java.util.UUID;

import dev.devquest.learning.application.MissionDetail;
import dev.devquest.learning.application.MissionService;
import dev.devquest.learning.application.MissionSummary;
import dev.devquest.shared.security.AuthenticatedUser;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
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

}
