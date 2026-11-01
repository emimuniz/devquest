package dev.devquest;

import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

import com.jayway.jsonpath.JsonPath;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import jakarta.servlet.http.Cookie;

import org.springframework.http.MediaType;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.RequestPostProcessor;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Base para testes de API contra um PostgreSQL real (Testcontainers). Cada teste cria
 * usuários com e-mails únicos, então não é preciso limpar o banco entre testes.
 */
@SpringBootTest
@AutoConfigureMockMvc
@Import(TestcontainersConfiguration.class)
public abstract class ApiTestSupport {

	protected static final String PASSWORD = "senha-segura-123";

	@Autowired
	protected MockMvc mvc;

	@Autowired
	protected JdbcClient jdbc;

	/**
	 * Reproduz o que o frontend faz: envia o valor do cookie XSRF-TOKEN no cabeçalho X-XSRF-TOKEN.
	 */
	protected static RequestPostProcessor xsrf() {
		String token = UUID.randomUUID().toString();
		return request -> {
			request.setCookies(new Cookie("XSRF-TOKEN", token));
			request.addHeader("X-XSRF-TOKEN", token);
			return request;
		};
	}

	protected static String uniqueEmail() {
		return "user-" + UUID.randomUUID() + "@example.com";
	}

	protected static String registerJson(String email, String displayName) {
		return """
				{"email":"%s","password":"%s","displayName":"%s","technicalLevel":"JUNIOR"}
				""".formatted(email, PASSWORD, displayName);
	}

	/**
	 * Cadastra um usuário e devolve a sessão autenticada criada pelo cadastro.
	 */
	protected MockHttpSession registerAndLogin(String displayName) throws Exception {
		return (MockHttpSession) mvc
			.perform(post("/api/auth/register").with(xsrf())
				.contentType(MediaType.APPLICATION_JSON)
				.content(registerJson(uniqueEmail(), displayName)))
			.andExpect(status().isCreated())
			.andReturn()
			.getRequest()
			.getSession(false);
	}


	protected String json(org.springframework.test.web.servlet.ResultActions result) throws Exception {
		return result.andReturn().getResponse().getContentAsString();
	}

	/** Respostas para uma tentativa: corretas ({@code correct = true}) ou todas erradas. */
	protected String answersFor(String attemptJson, boolean correct) {
		List<String> ids = JsonPath.read(attemptJson, "$.questions[*].id");
		Map<String, String> answers = ids.stream().collect(Collectors.toMap(id -> id, id -> jdbc.sql("""
				select option_key from assessment_option where question_id = :id and correct = :correct
				order by position limit 1
				""").param("id", UUID.fromString(id)).param("correct", correct).query(String.class).single()));
		StringBuilder body = new StringBuilder("{\"answers\":{");
		answers.forEach((id, key) -> body.append('"').append(id).append("\":\"").append(key).append("\","));
		body.setLength(body.length() - 1);
		return body.append("}}").toString();
	}

	/** Conclui uma aula pela API: inicia, revela a solução dos desafios e acerta o questionário. */
	protected void completeLesson(MockHttpSession session, String missionId) throws Exception {
		mvc.perform(post("/api/missions/{id}/start", missionId).with(xsrf()).session(session)).andExpect(status().isOk());
		List<String> challenges = JsonPath.read(json(mvc.perform(
				org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get("/api/missions/{id}/steps", missionId)
					.session(session))), "$[*].challenge.id");
		for (String challenge : challenges) {
			mvc.perform(post("/api/challenges/{id}/solution", challenge).with(xsrf()).session(session));
		}
		String quiz = json(mvc.perform(post("/api/missions/{id}/quiz/attempts", missionId).with(xsrf()).session(session)));
		mvc.perform(post("/api/assessments/{id}/submit", JsonPath.<String>read(quiz, "$.id")).with(xsrf())
			.session(session)
			.contentType(MediaType.APPLICATION_JSON)
			.content(answersFor(quiz, true))).andExpect(status().isOk());
		mvc.perform(post("/api/missions/{id}/complete", missionId).with(xsrf()).session(session))
			.andExpect(status().isOk());
	}

}
