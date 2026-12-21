package dev.devquest.levels.web;

import java.util.List;
import java.util.Map;
import java.util.UUID;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;

import dev.devquest.levels.application.AssessmentService;
import dev.devquest.levels.application.AttemptView;
import dev.devquest.levels.application.JourneyService;
import dev.devquest.levels.application.JourneyView;
import dev.devquest.levels.application.ProjectService;
import dev.devquest.levels.application.ProjectService.ProjectDetail;
import dev.devquest.shared.security.AuthenticatedUser;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
class LevelController {

	private final JourneyService journey;

	private final AssessmentService assessments;

	private final ProjectService projects;

	LevelController(JourneyService journey, AssessmentService assessments, ProjectService projects) {
		this.journey = journey;
		this.assessments = assessments;
		this.projects = projects;
	}

	/** Boletim: níveis, aulas com nota do questionário, prova e projeto. */
	@GetMapping("/journey")
	JourneyView journey(@AuthenticationPrincipal AuthenticatedUser user) {
		return journey.journey(user.id());
	}

	@GetMapping("/missions/{id}/quiz")
	ResponseEntity<AttemptView> quiz(@AuthenticationPrincipal AuthenticatedUser user, @PathVariable UUID id) {
		return ResponseEntity.of(assessments.latestQuiz(user.id(), id));
	}

	@PostMapping("/missions/{id}/quiz/attempts")
	AttemptView startQuiz(@AuthenticationPrincipal AuthenticatedUser user, @PathVariable UUID id) {
		return assessments.startQuiz(user.id(), id);
	}

	@GetMapping("/levels/{id}/exam")
	ResponseEntity<AttemptView> exam(@AuthenticationPrincipal AuthenticatedUser user, @PathVariable UUID id) {
		return ResponseEntity.of(assessments.latestExam(user.id(), id));
	}

	@PostMapping("/levels/{id}/exam/attempts")
	AttemptView startExam(@AuthenticationPrincipal AuthenticatedUser user, @PathVariable UUID id) {
		return assessments.startExam(user.id(), id);
	}

	@GetMapping("/assessments/{attemptId}")
	AttemptView attempt(@AuthenticationPrincipal AuthenticatedUser user, @PathVariable UUID attemptId) {
		return assessments.get(user.id(), attemptId);
	}

	@PostMapping("/assessments/{attemptId}/submit")
	AttemptView submit(@AuthenticationPrincipal AuthenticatedUser user, @PathVariable UUID attemptId,
			@Valid @RequestBody SubmitRequest body) {
		return assessments.submit(user.id(), attemptId, body.answers());
	}

	@GetMapping("/levels/{id}/project")
	ProjectDetail project(@AuthenticationPrincipal AuthenticatedUser user, @PathVariable UUID id) {
		return projects.get(user.id(), id);
	}

	@PutMapping("/levels/{id}/project/submission")
	ProjectDetail submitProject(@AuthenticationPrincipal AuthenticatedUser user, @PathVariable UUID id,
			@RequestBody ProjectSubmissionRequest body) {
		return projects.submit(user.id(), id, body.repoUrl(), body.confirmedRequirements(), body.answers());
	}

	record SubmitRequest(@NotNull(message = "Envie as respostas.") Map<UUID, String> answers) {
	}

	record ProjectSubmissionRequest(String repoUrl, List<Integer> confirmedRequirements, List<String> answers) {
	}

}
