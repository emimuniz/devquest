package dev.devquest.today.application;

import java.util.UUID;

import dev.devquest.catalog.domain.ContentStatus;
import dev.devquest.identity.application.ProfileService;
import dev.devquest.learning.application.MissionSummary;
import dev.devquest.learning.domain.UserMissionStatus;
import dev.devquest.learning.infrastructure.MissionRepository;
import dev.devquest.learning.infrastructure.UserMissionRepository;
import dev.devquest.today.application.TodayView.IndividualProgress;
import dev.devquest.today.application.TodayView.TrackProgress;

import org.springframework.data.domain.Limit;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class TodayService {

	private final ProfileService profiles;

	private final MissionRepository missions;

	private final UserMissionRepository userMissions;

	TodayService(ProfileService profiles, MissionRepository missions, UserMissionRepository userMissions) {
		this.profiles = profiles;
		this.missions = missions;
		this.userMissions = userMissions;
	}

	/**
	 * Recomendação inicial: continuar a missão interrompida mais recente; senão, a próxima
	 * missão não concluída na ordem das trilhas. Pré-requisitos e revisões entram na entrega 2.4.
	 */
	@Transactional(readOnly = true)
	public TodayView today(UUID userId) {
		MissionSummary mission = userMissions
			.findFirstByUserIdAndStatusOrderByUpdatedAtDesc(userId, UserMissionStatus.IN_PROGRESS)
			.map(progress -> MissionSummary.of(progress.getMission(), progress))
			.orElseGet(() -> missions
				.findNotCompletedBy(userId, ContentStatus.PUBLISHED, UserMissionStatus.COMPLETED, Limit.of(1))
				.stream()
				.findFirst()
				.map(next -> MissionSummary.of(next, null))
				.orElse(null));

		long completed = userMissions.countByUserIdAndStatus(userId, UserMissionStatus.COMPLETED);
		TrackProgress track = mission == null ? null : new TrackProgress(mission.trackTitle(),
				userMissions.countByUserIdAndStatusAndMission_Concept_Track_Id(userId, UserMissionStatus.COMPLETED,
						mission.trackId()),
				missions.countByConcept_Track_IdAndStatus(mission.trackId(), ContentStatus.PUBLISHED));

		return new TodayView(profiles.get(userId).getDisplayName(), mission, new IndividualProgress(completed, track));
	}

}
