package dev.devquest.today;

import java.util.UUID;

import com.jayway.jsonpath.JsonPath;
import dev.devquest.ApiTestSupport;
import org.junit.jupiter.api.Test;

import org.springframework.mock.web.MockHttpSession;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class TodayAndIsolationTest extends ApiTestSupport {

	@Test
	void newUserIsRecommendedTheFirstMissionOfTheFirstTrackWithContent() throws Exception {
		MockHttpSession session = registerAndLogin("Gabi");

		mvc.perform(get("/api/today").session(session))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.displayName").value("Gabi"))
			.andExpect(jsonPath("$.mission.title").value("A consulta que levava 4 segundos"))
			.andExpect(jsonPath("$.mission.trackTitle").value("Bancos de dados"))
			.andExpect(jsonPath("$.mission.state").value("NOT_STARTED"))
			.andExpect(jsonPath("$.mission.stepCount").value(8))
			.andExpect(jsonPath("$.progress.completedMissions").value(0))
			.andExpect(jsonPath("$.progress.currentTrack.totalMissions").value(3));
	}

	@Test
	void startedMissionBecomesTheMissionToContinueAndStartIsIdempotent() throws Exception {
		MockHttpSession session = registerAndLogin("Hugo");
		String missionId = firstMissionId(session);

		mvc.perform(post("/api/missions/{id}/start", missionId).with(xsrf()).session(session))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.state").value("IN_PROGRESS"));
		mvc.perform(post("/api/missions/{id}/start", missionId).with(xsrf()).session(session))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.state").value("IN_PROGRESS"));

		mvc.perform(get("/api/today").session(session))
			.andExpect(jsonPath("$.mission.id").value(missionId))
			.andExpect(jsonPath("$.mission.state").value("IN_PROGRESS"));
	}

	@Test
	void oneUsersMissionProgressIsInvisibleToAnotherUser() throws Exception {
		MockHttpSession alice = registerAndLogin("Alice");
		MockHttpSession bob = registerAndLogin("Bob");
		String missionId = firstMissionId(bob);

		mvc.perform(post("/api/missions/{id}/start", missionId).with(xsrf()).session(bob))
			.andExpect(status().isOk());

		mvc.perform(get("/api/today").session(alice))
			.andExpect(jsonPath("$.displayName").value("Alice"))
			.andExpect(jsonPath("$.mission.state").value("NOT_STARTED"));
		mvc.perform(get("/api/missions/{id}", missionId).session(alice))
			.andExpect(jsonPath("$.mission.state").value("NOT_STARTED"));
		mvc.perform(get("/api/me").session(alice)).andExpect(jsonPath("$.displayName").value("Alice"));
	}

	@Test
	void missionDetailListsItsVerifiableSources() throws Exception {
		MockHttpSession session = registerAndLogin("Juca");
		String missionId = firstMissionId(session);

		mvc.perform(get("/api/missions/{id}", missionId).session(session))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.mission.title").value("A consulta que levava 4 segundos"))
			.andExpect(jsonPath("$.sources.length()").value(11))
			.andExpect(jsonPath("$.sources[0].url").value("https://www.postgresql.org/docs/18/indexes-intro.html"))
			.andExpect(jsonPath("$.sources[0].type").value("OFFICIAL_DOCS"))
			.andExpect(jsonPath("$.sources[0].validationStatus").value("VERIFIED"))
			.andExpect(jsonPath("$.sources[0].accessedOn").value("2026-11-01"));
	}

	@Test
	void unknownMissionReturnsNotFound() throws Exception {
		MockHttpSession session = registerAndLogin("Iris");

		mvc.perform(post("/api/missions/{id}/start", UUID.randomUUID()).with(xsrf()).session(session))
			.andExpect(status().isNotFound());
	}

	private String firstMissionId(MockHttpSession session) throws Exception {
		String body = mvc.perform(get("/api/today").session(session)).andReturn().getResponse().getContentAsString();
		return JsonPath.read(body, "$.mission.id");
	}

}
