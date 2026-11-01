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
	void newUserStartsAtTheFirstLessonOfLevelOne() throws Exception {
		MockHttpSession session = registerAndLogin("Gabi");

		mvc.perform(get("/api/today").session(session))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.displayName").value("Gabi"))
			.andExpect(jsonPath("$.next.type").value("LESSON"))
			.andExpect(jsonPath("$.mission.title").value("Seu primeiro programa"))
			.andExpect(jsonPath("$.mission.state").value("NOT_STARTED"))
			.andExpect(jsonPath("$.mission.stepCount").value(7))
			.andExpect(jsonPath("$.level.position").value(1))
			.andExpect(jsonPath("$.level.lessons.length()").value(5))
			.andExpect(jsonPath("$.level.exam.status").value("LOCKED"))
			.andExpect(jsonPath("$.level.project.status").value("LOCKED"));
	}

	@Test
	void startedMissionBecomesTheMissionToContinueAndStartIsIdempotent() throws Exception {
		MockHttpSession session = registerAndLogin("Hugo");
		String missionId = firstMissionId(session);

		mvc.perform(post("/api/missions/{id}/start", missionId).with(xsrf()).session(session))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.state").value("IN_PROGRESS"));
		mvc.perform(post("/api/missions/{id}/start", missionId).with(xsrf()).session(session))
			.andExpect(status().isOk());

		mvc.perform(get("/api/today").session(session))
			.andExpect(jsonPath("$.mission.id").value(missionId))
			.andExpect(jsonPath("$.mission.state").value("IN_PROGRESS"));
	}

	@Test
	void oneUsersMissionProgressIsInvisibleToAnotherUser() throws Exception {
		MockHttpSession alice = registerAndLogin("Alice");
		MockHttpSession bob = registerAndLogin("Bob");
		String missionId = firstMissionId(bob);

		mvc.perform(post("/api/missions/{id}/start", missionId).with(xsrf()).session(bob)).andExpect(status().isOk());

		mvc.perform(get("/api/today").session(alice))
			.andExpect(jsonPath("$.displayName").value("Alice"))
			.andExpect(jsonPath("$.mission.state").value("NOT_STARTED"));
		mvc.perform(get("/api/missions/{id}", missionId).session(alice))
			.andExpect(jsonPath("$.mission.state").value("NOT_STARTED"));
	}

	@Test
	void missionDetailListsItsVerifiableSources() throws Exception {
		MockHttpSession session = registerAndLogin("Juca");

		mvc.perform(get("/api/missions/{id}", firstMissionId(session)).session(session))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.sources.length()").value(3))
			.andExpect(jsonPath("$.sources[0].url").value("https://docs.oracle.com/javase/tutorial/getStarted/intro/definition.html"))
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
		return JsonPath.read(json(mvc.perform(get("/api/today").session(session))), "$.mission.id");
	}

}
