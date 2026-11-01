package dev.devquest.learning.application;

import java.util.List;

import dev.devquest.learning.domain.ClaimKind;
import dev.devquest.learning.domain.StepKind;
import dev.devquest.learning.infrastructure.MissionStepQueries.StepSource;

public record StepView(int position, StepKind kind, String title, String body, ClaimKind claimKind,
		List<StepSource> sources, ChallengeView challenge) {

}
