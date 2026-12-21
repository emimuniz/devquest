package dev.devquest.levels;

import java.util.HashSet;
import java.util.List;
import java.util.Set;

import com.jayway.jsonpath.JsonPath;
import dev.devquest.ApiTestSupport;
import org.junit.jupiter.api.Test;

import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpSession;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Nível: aulas (com questionário) → prova final (nota mínima 7, pode refazer) → projeto → próximo nível.
 */
class LevelJourneyTest extends ApiTestSupport {

	@Test
	void lessonsOfALockedLevelCannotBeStarted() throws Exception {
		MockHttpSession session = registerAndLogin("Lu");

		mvc.perform(post("/api/missions/{id}/start", levelTwoMission()).with(xsrf()).session(session))
			.andExpect(status().isConflict())
			.andExpect(jsonPath("$.detail").value(containsString("Nível 3")));
	}

	@Test
	void quizHidesAnswersUntilSubmittedAndRequiresEveryQuestion() throws Exception {
		MockHttpSession session = registerAndLogin("Quiz");
		String mission = nextLesson(session);
		mvc.perform(post("/api/missions/{id}/start", mission).with(xsrf()).session(session));

		String quiz = json(mvc.perform(post("/api/missions/{id}/quiz/attempts", mission).with(xsrf()).session(session))
			.andExpect(jsonPath("$.submitted").value(false))
			.andExpect(jsonPath("$.questions[0].correctOption").doesNotExist())
			.andExpect(jsonPath("$.questions[0].explanation").doesNotExist()));
		String attempt = JsonPath.read(quiz, "$.id");

		mvc.perform(post("/api/assessments/{id}/submit", attempt).with(xsrf()).session(session)
			.contentType(MediaType.APPLICATION_JSON).content("{\"answers\":{}}"))
			.andExpect(status().isBadRequest())
			.andExpect(jsonPath("$.fieldErrors.answers").value(containsString("em branco")));

		mvc.perform(post("/api/assessments/{id}/submit", attempt).with(xsrf()).session(session)
			.contentType(MediaType.APPLICATION_JSON).content(answersFor(quiz, false)))
			.andExpect(jsonPath("$.score").value(0.0))
			.andExpect(jsonPath("$.passed").value(false))
			.andExpect(jsonPath("$.questions[0].correctOption").exists())
			.andExpect(jsonPath("$.questions[0].explanation").exists());

		MockHttpSession other = registerAndLogin("Outra");
		mvc.perform(get("/api/assessments/{id}", attempt).session(other)).andExpect(status().isNotFound());
	}

	@Test
	void fullLevelUnlocksTheNextOne() throws Exception {
		MockHttpSession session = registerAndLogin("Nivel");
		String levelOne = JsonPath.read(json(mvc.perform(get("/api/today").session(session))), "$.level.id");

		mvc.perform(post("/api/levels/{id}/exam/attempts", levelOne).with(xsrf()).session(session))
			.andExpect(status().isConflict());

		for (int lesson = 0; lesson < 5; lesson++) {
			completeLesson(session, nextLesson(session));
		}
		mvc.perform(get("/api/today").session(session))
			.andExpect(jsonPath("$.next.type").value("EXAM"))
			.andExpect(jsonPath("$.level.exam.status").value("AVAILABLE"));

		String failed = json(mvc.perform(post("/api/levels/{id}/exam/attempts", levelOne).with(xsrf()).session(session))
			.andExpect(jsonPath("$.questions.length()").value(10)));
		mvc.perform(post("/api/assessments/{id}/submit", JsonPath.<String>read(failed, "$.id")).with(xsrf()).session(session)
			.contentType(MediaType.APPLICATION_JSON).content(answersFor(failed, false)))
			.andExpect(jsonPath("$.passed").value(false))
			.andExpect(jsonPath("$.passScore").value(7.0));
		mvc.perform(put("/api/levels/{id}/project/submission", levelOne).with(xsrf()).session(session)
			.contentType(MediaType.APPLICATION_JSON).content(projectBody(6, 50)))
			.andExpect(status().isConflict());

		String retake = json(mvc.perform(post("/api/levels/{id}/exam/attempts", levelOne).with(xsrf()).session(session)));
		Set<String> first = new HashSet<>(JsonPath.<List<String>>read(failed, "$.questions[*].id"));
		List<String> second = JsonPath.read(retake, "$.questions[*].id");
		assertThat(second.stream().filter(first::contains).count())
			.as("a nova prova prioriza questões que não caíram (banco de 16, prova de 10)").isLessThanOrEqualTo(4);
		mvc.perform(post("/api/assessments/{id}/submit", JsonPath.<String>read(retake, "$.id")).with(xsrf()).session(session)
			.contentType(MediaType.APPLICATION_JSON).content(answersFor(retake, true)))
			.andExpect(jsonPath("$.score").value(10.0))
			.andExpect(jsonPath("$.passed").value(true));

		mvc.perform(get("/api/today").session(session)).andExpect(jsonPath("$.next.type").value("PROJECT"));
		mvc.perform(put("/api/levels/{id}/project/submission", levelOne).with(xsrf()).session(session)
			.contentType(MediaType.APPLICATION_JSON).content(projectBody(5, 50)))
			.andExpect(status().isBadRequest())
			.andExpect(jsonPath("$.fieldErrors.requirements").exists());
		mvc.perform(put("/api/levels/{id}/project/submission", levelOne).with(xsrf()).session(session)
			.contentType(MediaType.APPLICATION_JSON).content(projectBody(6, 10)))
			.andExpect(status().isBadRequest())
			.andExpect(jsonPath("$.fieldErrors.answers").exists());
		mvc.perform(put("/api/levels/{id}/project/submission", levelOne).with(xsrf()).session(session)
			.contentType(MediaType.APPLICATION_JSON).content(projectBody(6, 50)))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.status").value("DONE"))
			.andExpect(jsonPath("$.submission.repoUrl").value("https://github.com/exemplo/adivinhacao"));

		mvc.perform(get("/api/journey").session(session))
			.andExpect(jsonPath("$.levels[0].status").value("COMPLETED"))
			.andExpect(jsonPath("$.levels[0].exam.bestScore").value(10.0))
			.andExpect(jsonPath("$.levels[1].status").value("IN_PROGRESS"));
		mvc.perform(get("/api/today").session(session))
			.andExpect(jsonPath("$.next.type").value("LESSON"))
			.andExpect(jsonPath("$.level.position").value(2))
			.andExpect(jsonPath("$.mission.title").value("Organizando o código com métodos"));
		mvc.perform(post("/api/missions/{id}/start", nextLesson(session)).with(xsrf()).session(session))
			.andExpect(status().isOk());
		mvc.perform(post("/api/missions/{id}/start", levelTwoMission()).with(xsrf()).session(session))
			.andExpect(status().isConflict());
	}

	private String nextLesson(MockHttpSession session) throws Exception {
		return JsonPath.read(json(mvc.perform(get("/api/today").session(session))), "$.next.missionId");
	}

	private String levelTwoMission() {
		return jdbc.sql("select id from mission where slug = 'consulta-de-4-segundos'").query(String.class).single();
	}

	private static String projectBody(int confirmed, int answerLength) {
		String answer = "\"" + "a".repeat(answerLength) + "\"";
		StringBuilder requirements = new StringBuilder();
		for (int i = 1; i <= confirmed; i++) {
			requirements.append(i).append(i < confirmed ? "," : "");
		}
		return """
				{"repoUrl":"https://github.com/exemplo/adivinhacao","confirmedRequirements":[%s],
				 "answers":[%s,%s,%s]}
				""".formatted(requirements, answer, answer, answer);
	}

}
