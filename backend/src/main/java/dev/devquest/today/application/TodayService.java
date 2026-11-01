package dev.devquest.today.application;

import java.util.UUID;

import dev.devquest.catalog.domain.ContentStatus;
import dev.devquest.identity.application.ProfileService;
import dev.devquest.learning.application.MissionSummary;
import dev.devquest.learning.infrastructure.MissionRepository;
import dev.devquest.learning.infrastructure.UserMissionRepository;
import dev.devquest.levels.application.JourneyService;
import dev.devquest.levels.application.JourneyView;
import dev.devquest.levels.application.JourneyView.LevelView;
import dev.devquest.levels.application.JourneyView.NextStepType;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class TodayService {

	private final ProfileService profiles;

	private final JourneyService journey;

	private final MissionRepository missions;

	private final UserMissionRepository userMissions;

	TodayService(ProfileService profiles, JourneyService journey, MissionRepository missions,
			UserMissionRepository userMissions) {
		this.profiles = profiles;
		this.journey = journey;
		this.missions = missions;
		this.userMissions = userMissions;
	}

	/**
	 * O próximo passo segue a ordem do nível atual: aulas → prova final → projeto. Revisões entram
	 * na entrega 2.4.
	 */
	@Transactional(readOnly = true)
	public TodayView today(UUID userId) {
		JourneyView view = journey.journey(userId);
		LevelView level = view.next().levelId() == null ? null
				: view.levels().stream().filter(l -> l.id().equals(view.next().levelId())).findFirst().orElse(null);
		MissionSummary mission = view.next().type() != NextStepType.LESSON ? null
				: missions.findByIdAndStatus(view.next().missionId(), ContentStatus.PUBLISHED)
					.map(m -> MissionSummary.of(m, userMissions.findByUserIdAndMission_Id(userId, m.getId()).orElse(null)))
					.orElse(null);
		return new TodayView(profiles.get(userId).getDisplayName(), mission, level, view.next());
	}

}
