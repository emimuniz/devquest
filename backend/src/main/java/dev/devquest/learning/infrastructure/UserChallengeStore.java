package dev.devquest.learning.infrastructure;

import java.util.List;
import java.util.UUID;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;

/**
 * Estado e histórico privados de um usuário nos desafios. Toda operação recebe o userId.
 */
@Component
public class UserChallengeStore {

	private final JdbcClient jdbc;

	UserChallengeStore(JdbcClient jdbc) {
		this.jdbc = jdbc;
	}

	public record State(int hintsRevealed, boolean solved, boolean solutionRevealed) {

		static final State INITIAL = new State(0, false, false);

		public boolean resolved() {
			return solved || solutionRevealed;
		}

	}

	public record Attempt(String selectedOption, boolean correct, boolean afterSolution) {
	}

	public State state(UUID userId, UUID challengeId) {
		return jdbc.sql("""
				select hints_revealed, solved_at is not null as solved, solution_revealed_at is not null as solution_revealed
				from user_challenge where user_id = :user and challenge_id = :challenge
				""")
			.param("user", userId)
			.param("challenge", challengeId)
			.query(State.class)
			.optional()
			.orElse(State.INITIAL);
	}

	public void revealNextHint(UUID userId, UUID challengeId, int totalHints) {
		jdbc.sql("""
				insert into user_challenge (user_id, challenge_id, hints_revealed) values (:user, :challenge, least(1, :total))
				on conflict (user_id, challenge_id) do update
				set hints_revealed = least(user_challenge.hints_revealed + 1, :total), updated_at = now()
				""")
			.param("user", userId)
			.param("challenge", challengeId)
			.param("total", totalHints)
			.update();
	}

	public void markSolved(UUID userId, UUID challengeId) {
		upsertTimestamp(userId, challengeId, "solved_at");
	}

	public void markSolutionRevealed(UUID userId, UUID challengeId) {
		upsertTimestamp(userId, challengeId, "solution_revealed_at");
	}

	private void upsertTimestamp(UUID userId, UUID challengeId, String column) {
		// column vem de constantes internas, nunca de entrada do usuário.
		jdbc.sql("""
				insert into user_challenge (user_id, challenge_id, %1$s) values (:user, :challenge, now())
				on conflict (user_id, challenge_id) do update
				set %1$s = coalesce(user_challenge.%1$s, now()), updated_at = now()
				""".formatted(column))
			.param("user", userId)
			.param("challenge", challengeId)
			.update();
	}

	public void recordAttempt(UUID userId, UUID challengeId, int missionVersion, String option, boolean correct,
			int hintsUsed, boolean afterSolution) {
		jdbc.sql("""
				insert into challenge_attempt (id, user_id, challenge_id, mission_version, selected_option, correct,
				    hints_used, after_solution)
				values (:id, :user, :challenge, :version, :option, :correct, :hints, :afterSolution)
				""")
			.param("id", UUID.randomUUID())
			.param("user", userId)
			.param("challenge", challengeId)
			.param("version", missionVersion)
			.param("option", option)
			.param("correct", correct)
			.param("hints", hintsUsed)
			.param("afterSolution", afterSolution)
			.update();
	}

	public List<Attempt> attempts(UUID userId, UUID challengeId) {
		return jdbc.sql("""
				select selected_option, correct, after_solution from challenge_attempt
				where user_id = :user and challenge_id = :challenge order by created_at
				""")
			.param("user", userId)
			.param("challenge", challengeId)
			.query(Attempt.class)
			.list();
	}

}
