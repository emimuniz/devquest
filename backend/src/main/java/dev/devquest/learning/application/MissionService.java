package dev.devquest.learning.application;

import java.util.UUID;

import dev.devquest.catalog.domain.ContentStatus;
import dev.devquest.catalog.application.SourceQueries;
import dev.devquest.learning.domain.Mission;
import dev.devquest.learning.domain.UserMission;
import dev.devquest.learning.infrastructure.MissionRepository;
import dev.devquest.learning.infrastructure.UserMissionRepository;
import dev.devquest.shared.error.NotFoundException;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class MissionService {

	private final MissionRepository missions;

	private final UserMissionRepository userMissions;

	private final SourceQueries sources;

	MissionService(MissionRepository missions, UserMissionRepository userMissions, SourceQueries sources) {
		this.missions = missions;
		this.userMissions = userMissions;
		this.sources = sources;
	}

	@Transactional(readOnly = true)
	public MissionDetail get(UUID userId, UUID missionId) {
		Mission mission = findPublished(missionId);
		MissionSummary summary = MissionSummary.of(mission,
				userMissions.findByUserIdAndMission_Id(userId, missionId).orElse(null));
		return new MissionDetail(summary, sources.forMission(missionId));
	}

	/**
	 * Idempotente: iniciar uma missão já iniciada apenas devolve o progresso existente.
	 */
	@Transactional
	public MissionSummary start(UUID userId, UUID missionId) {
		Mission mission = findPublished(missionId);
		UserMission progress = userMissions.findByUserIdAndMission_Id(userId, missionId)
			.orElseGet(() -> userMissions.save(new UserMission(userId, mission)));
		return MissionSummary.of(mission, progress);
	}

	private Mission findPublished(UUID missionId) {
		return missions.findByIdAndStatus(missionId, ContentStatus.PUBLISHED)
			.orElseThrow(() -> new NotFoundException("Missão não encontrada."));
	}

}
