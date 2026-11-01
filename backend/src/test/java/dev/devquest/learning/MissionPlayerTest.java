package dev.devquest.learning;

import com.jayway.jsonpath.JsonPath;
import dev.devquest.ApiTestSupport;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpSession;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.not;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Percorre a missão "A consulta que levava 4 segundos": etapa 4 é o experimento (resposta certa: c),
 * etapas 5 e 6 são desafios (certas: c e b).
 */
class MissionPlayerTest extends ApiTestSupport {

	private MockHttpSession session;

	private String missionId;

	@BeforeEach
	void startFirstMission() throws Exception {
		session = registerAndLogin("Lia");
		String today = mvc.perform(get("/api/today").session(session)).andReturn().getResponse().getContentAsString();
		missionId = JsonPath.read(today, "$.mission.id");
		mvc.perform(post("/api/missions/{id}/start", missionId).with(xsrf()).session(session))
			.andExpect(status().isOk());
	}

	@Test
	void stepsComeInPedagogicalOrderWithClaimsSourcesAndChallenges() throws Exception {
		mvc.perform(get("/api/missions/{id}/steps", missionId).session(session))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.length()").value(8))
			.andExpect(jsonPath("$[0].kind").value("CURIOSITY"))
			.andExpect(jsonPath("$[0].claimKind").value("HYPOTHETICAL"))
			.andExpect(jsonPath("$[1].claimKind").value("FACT"))
			.andExpect(jsonPath("$[1].sources[0].url").exists())
			.andExpect(jsonPath("$[3].kind").value("EXPERIMENT"))
			.andExpect(jsonPath("$[3].challenge.options.length()").value(4))
			.andExpect(jsonPath("$[7].kind").value("SUMMARY"));
	}

	@Test
	void openChallengeNeverLeaksTheAnswer() throws Exception {
		String challengeId = challengeId(4);

		mvc.perform(get("/api/challenges/{id}", challengeId).session(session))
			.andExpect(jsonPath("$.status").value("OPEN"))
			.andExpect(jsonPath("$.resolution").doesNotExist())
			.andExpect(jsonPath("$.hints.length()").value(0))
			.andExpect(content().string(not(containsString("\"correct\""))))
			.andExpect(content().string(not(containsString("explanation"))));
	}

	@Test
	void wrongAnswerExplainsTheChosenOptionAndAllowsRetry() throws Exception {
		String challengeId = challengeId(4);

		answer(challengeId, "a").andExpect(jsonPath("$.status").value("OPEN"))
			.andExpect(jsonPath("$.attempts[0].correct").value(false))
			.andExpect(jsonPath("$.attempts[0].explanation").value(containsString("Igualdade")))
			.andExpect(jsonPath("$.resolution").doesNotExist());

		answer(challengeId, "c").andExpect(jsonPath("$.status").value("SOLVED"))
			.andExpect(jsonPath("$.attempts.length()").value(2))
			.andExpect(jsonPath("$.resolution.solution").exists())
			.andExpect(jsonPath("$.resolution.options[2].correct").value(true));
	}

	@Test
	void hintsAreRevealedOneAtATimeAndCappedAtTheTotal() throws Exception {
		String challengeId = challengeId(4);

		hint(challengeId).andExpect(jsonPath("$.hints.length()").value(1)).andExpect(jsonPath("$.hintsTotal").value(2));
		hint(challengeId).andExpect(jsonPath("$.hints.length()").value(2));
		hint(challengeId).andExpect(jsonPath("$.hints.length()").value(2));

		answer(challengeId, "c").andExpect(jsonPath("$.status").value("SOLVED"));
	}

	@Test
	void notKnowingTheAnswerRevealsTheSolutionWithoutCountingAsSolved() throws Exception {
		String challengeId = challengeId(4);

		mvc.perform(post("/api/challenges/{id}/solution", challengeId).with(xsrf()).session(session))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.status").value("SOLUTION_REVEALED"))
			.andExpect(jsonPath("$.resolution.solution").exists())
			.andExpect(jsonPath("$.resolution.commonMistakes").exists());

		answer(challengeId, "c").andExpect(jsonPath("$.status").value("SOLUTION_REVEALED"))
			.andExpect(jsonPath("$.attempts[0].afterSolution").value(true));
	}

	@Test
	void cannotSkipPastAnUnresolvedChallengeButCanAlwaysGoBack() throws Exception {
		move(3).andExpect(status().isOk()).andExpect(jsonPath("$.currentStep").value(3));
		move(4).andExpect(status().isOk());
		move(5).andExpect(status().isConflict())
			.andExpect(jsonPath("$.detail").value(containsString("etapa 4")));
		move(2).andExpect(status().isOk()).andExpect(jsonPath("$.currentStep").value(2));

		answer(challengeId(4), "c");
		move(5).andExpect(status().isOk());
		move(99).andExpect(status().isBadRequest());
	}

	@Test
	void completingTheMissionRequiresEveryChallengeAndUnlocksTheNextOne() throws Exception {
		mvc.perform(post("/api/missions/{id}/complete", missionId).with(xsrf()).session(session))
			.andExpect(status().isConflict());

		answer(challengeId(4), "c");
		answer(challengeId(5), "c");
		mvc.perform(post("/api/challenges/{id}/solution", challengeId(6)).with(xsrf()).session(session));

		mvc.perform(post("/api/missions/{id}/complete", missionId).with(xsrf()).session(session))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.state").value("COMPLETED"))
			.andExpect(jsonPath("$.currentStep").value(8));

		mvc.perform(get("/api/today").session(session))
			.andExpect(jsonPath("$.mission.title").value("Lendo o plano de execução"))
			.andExpect(jsonPath("$.progress.completedMissions").value(1))
			.andExpect(jsonPath("$.progress.currentTrack.completedMissions").value(1));
	}

	@Test
	void anotherUserDoesNotSeeMyHintsOrAttempts() throws Exception {
		String challengeId = challengeId(4);
		hint(challengeId);
		answer(challengeId, "a");

		MockHttpSession other = registerAndLogin("Outra");
		mvc.perform(get("/api/challenges/{id}", challengeId).session(other))
			.andExpect(jsonPath("$.hints.length()").value(0))
			.andExpect(jsonPath("$.attempts.length()").value(0))
			.andExpect(jsonPath("$.status").value("OPEN"));
	}

	@Test
	void invalidOptionIsRejected() throws Exception {
		answer(challengeId(4), "z").andExpect(status().isBadRequest())
			.andExpect(jsonPath("$.fieldErrors.option").exists());
	}

	private String challengeId(int position) throws Exception {
		String steps = mvc.perform(get("/api/missions/{id}/steps", missionId).session(session))
			.andReturn()
			.getResponse()
			.getContentAsString();
		return JsonPath.read(steps, "$[" + (position - 1) + "].challenge.id");
	}

	private org.springframework.test.web.servlet.ResultActions answer(String challengeId, String option)
			throws Exception {
		return mvc.perform(post("/api/challenges/{id}/attempts", challengeId).with(xsrf())
			.session(session)
			.contentType(MediaType.APPLICATION_JSON)
			.content("{\"option\":\"" + option + "\"}"));
	}

	private org.springframework.test.web.servlet.ResultActions hint(String challengeId) throws Exception {
		return mvc.perform(post("/api/challenges/{id}/hints", challengeId).with(xsrf()).session(session));
	}

	private org.springframework.test.web.servlet.ResultActions move(int step) throws Exception {
		return mvc.perform(put("/api/missions/{id}/progress", missionId).with(xsrf())
			.session(session)
			.contentType(MediaType.APPLICATION_JSON)
			.content("{\"step\":" + step + "}"));
	}

}
