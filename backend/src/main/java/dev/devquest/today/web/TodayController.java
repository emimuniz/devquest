package dev.devquest.today.web;

import dev.devquest.shared.security.AuthenticatedUser;
import dev.devquest.today.application.TodayService;
import dev.devquest.today.application.TodayView;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
class TodayController {

	private final TodayService today;

	TodayController(TodayService today) {
		this.today = today;
	}

	@GetMapping("/api/today")
	TodayView today(@AuthenticationPrincipal AuthenticatedUser user) {
		return today.today(user.id());
	}

}
