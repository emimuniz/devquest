package dev.devquest.learning.application;

import java.util.UUID;

import dev.devquest.learning.domain.Difficulty;
import dev.devquest.learning.domain.Mission;
import dev.devquest.learning.domain.UserMission;

public record MissionSummary(UUID id, String title, String objective, UUID trackId, String trackTitle,
		String conceptTitle, int estimatedMinutes, Difficulty difficulty, int stepCount, MissionState state, int currentStep) {

	public static MissionSummary of(Mission mission, UserMission progress) {
		MissionState state = progress == null ? MissionState.NOT_STARTED
				: MissionState.valueOf(progress.getStatus().name());
		var concept = mission.getConcept();
		return new MissionSummary(mission.getId(), mission.getTitle(), mission.getObjective(),
				concept.getTrack().getId(), concept.getTrack().getTitle(), concept.getTitle(),
				mission.getEstimatedMinutes(), mission.getDifficulty(), mission.getStepCount(), state,
				progress == null ? 0 : progress.getCurrentStep());
	}

}
