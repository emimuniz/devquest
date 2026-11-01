package dev.devquest.learning.application;

import java.util.List;
import java.util.UUID;

import dev.devquest.catalog.domain.ContentStatus;
import dev.devquest.catalog.application.SourceQueries;
import dev.devquest.learning.domain.Mission;
import dev.devquest.learning.domain.UserMission;
import dev.devquest.learning.infrastructure.MissionRepository;
import dev.devquest.learning.infrastructure.MissionStepQueries;
import dev.devquest.learning.infrastructure.UserMissionRepository;
import dev.devquest.levels.application.AssessmentService;
import dev.devquest.levels.application.JourneyService;
import dev.devquest.shared.error.ConflictException;
import dev.devquest.shared.error.InvalidInputException;
import dev.devquest.shared.error.NotFoundException;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class MissionService {

	private final MissionRepository missions;

	private final UserMissionRepository userMissions;

	private final SourceQueries sources;

	private final MissionStepQueries steps;

	private final ChallengeService challenges;

	private final JourneyService journey;

	private final AssessmentService assessments;

	MissionService(MissionRepository missions, UserMissionRepository userMissions, SourceQueries sources,
			MissionStepQueries steps, ChallengeService challenges, JourneyService journey,
			AssessmentService assessments) {
		this.missions = missions;
		this.userMissions = userMissions;
		this.sources = sources;
		this.steps = steps;
		this.challenges = challenges;
		this.journey = journey;
		this.assessments = assessments;
	}

	@Transactional(readOnly = true)
	public List<StepView> steps(UUID userId, UUID missionId) {
		findPublished(missionId);
		return steps.steps(missionId)
			.stream()
			.map(step -> new StepView(step.position(), step.kind(), step.title(), step.body(), step.claimKind(),
					steps.sources(step.id()),
					step.challengeId() == null ? null : challenges.view(userId, step.challengeId())))
			.toList();
	}

	/**
	 * Registra a etapa em que o usuário está. Voltar é sempre permitido; avançar além de um desafio
	 * exige tê-lo resolvido (acertando ou pedindo a solução).
	 */
	@Transactional
	public MissionSummary moveTo(UUID userId, UUID missionId, int step) {
		Mission mission = findPublished(missionId);
		UserMission progress = started(userId, missionId);
		if (step < 1 || step > mission.getStepCount()) {
			throw new InvalidInputException("step", "Etapa inexistente.");
		}
		requireChallengesResolvedBefore(userId, missionId, step);
		progress.moveTo(step);
		return MissionSummary.of(mission, progress);
	}

	@Transactional
	public MissionSummary complete(UUID userId, UUID missionId) {
		Mission mission = findPublished(missionId);
		UserMission progress = started(userId, missionId);
		requireChallengesResolvedBefore(userId, missionId, mission.getStepCount() + 1);
		if (!assessments.quizSubmittedOrNotRequired(userId, missionId)) {
			throw new ConflictException("Entregue o questionário da aula para concluí-la.");
		}
		progress.complete(mission.getStepCount());
		return MissionSummary.of(mission, progress);
	}

	private UserMission started(UUID userId, UUID missionId) {
		return userMissions.findByUserIdAndMission_Id(userId, missionId)
			.orElseThrow(() -> new ConflictException("Comece a missão antes de avançar nas etapas."));
	}

	private void requireChallengesResolvedBefore(UUID userId, UUID missionId, int step) {
		steps.firstUnresolvedChallengeStep(userId, missionId, step).ifPresent(position -> {
			throw new ConflictException("Responda o desafio da etapa " + position
					+ " antes de seguir. Se não souber, peça uma dica ou veja a solução comentada.");
		});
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
		UserMission progress = userMissions.findByUserIdAndMission_Id(userId, missionId).orElseGet(() -> {
			journey.requireLevelOpenForMission(userId, missionId);
			return userMissions.save(new UserMission(userId, mission));
		});
		return MissionSummary.of(mission, progress);
	}

	private Mission findPublished(UUID missionId) {
		return missions.findByIdAndStatus(missionId, ContentStatus.PUBLISHED)
			.orElseThrow(() -> new NotFoundException("Missão não encontrada."));
	}

}
