package dev.devquest.learning.infrastructure;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import dev.devquest.learning.domain.ClaimKind;
import dev.devquest.learning.domain.StepKind;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;

@Component
public class MissionStepQueries {

	private final JdbcClient jdbc;

	MissionStepQueries(JdbcClient jdbc) {
		this.jdbc = jdbc;
	}

	public record StepRow(UUID id, int position, StepKind kind, String title, String body, ClaimKind claimKind,
			UUID challengeId) {
	}

	public record StepSource(String title, String url) {
	}

	public List<StepRow> steps(UUID missionId) {
		return jdbc.sql("""
				select id, position, kind, title, body, claim_kind, challenge_id from mission_step
				where mission_id = :mission order by position
				""")
			.param("mission", missionId)
			.query(StepRow.class)
			.list();
	}

	public List<StepSource> sources(UUID stepId) {
		return jdbc.sql("""
				select s.title, s.url from mission_step_source ss join source s on s.id = ss.source_id
				where ss.step_id = :step order by s.title
				""")
			.param("step", stepId)
			.query(StepSource.class)
			.list();
	}

	/**
	 * Primeira etapa com desafio, antes de {@code beforePosition}, que o usuário ainda não resolveu
	 * (nem acertou, nem pediu a solução).
	 */
	public Optional<Integer> firstUnresolvedChallengeStep(UUID userId, UUID missionId, int beforePosition) {
		return jdbc.sql("""
				select s.position from mission_step s
				left join user_challenge uc on uc.challenge_id = s.challenge_id and uc.user_id = :user
				where s.mission_id = :mission and s.challenge_id is not null and s.position < :before
				  and (uc.solved_at is null and uc.solution_revealed_at is null)
				order by s.position limit 1
				""")
			.param("user", userId)
			.param("mission", missionId)
			.param("before", beforePosition)
			.query(Integer.class)
			.optional();
	}

}
