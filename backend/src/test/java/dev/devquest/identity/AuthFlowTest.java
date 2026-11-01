package dev.devquest.identity;

import dev.devquest.ApiTestSupport;
import org.junit.jupiter.api.Test;

import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpSession;

import static org.hamcrest.Matchers.not;
import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.cookie;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class AuthFlowTest extends ApiTestSupport {

	@Test
	void registerCreatesAccountAndAuthenticatedSession() throws Exception {
		String email = uniqueEmail();
		MockHttpSession session = (MockHttpSession) mvc
			.perform(post("/api/auth/register").with(xsrf())
				.contentType(MediaType.APPLICATION_JSON)
				.content(registerJson(email.toUpperCase(), "Ana")))
			.andExpect(status().isCreated())
			.andExpect(jsonPath("$.email").value(email))
			.andExpect(jsonPath("$.displayName").value("Ana"))
			.andExpect(jsonPath("$.preferredLanguage").value("JAVA"))
			.andExpect(content().string(not(containsString("password"))))
			.andReturn()
			.getRequest()
			.getSession(false);

		mvc.perform(get("/api/me").session(session))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.email").value(email));
	}

	@Test
	void loginWithCorrectPasswordAndLogoutEndsSession() throws Exception {
		String email = uniqueEmail();
		mvc.perform(post("/api/auth/register").with(xsrf())
			.contentType(MediaType.APPLICATION_JSON)
			.content(registerJson(email, "Bia"))).andExpect(status().isCreated());

		MockHttpSession session = (MockHttpSession) mvc
			.perform(post("/api/auth/login").with(xsrf())
				.contentType(MediaType.APPLICATION_JSON)
				.content("""
						{"email":"%s","password":"%s"}
						""".formatted(email, PASSWORD)))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.displayName").value("Bia"))
			.andReturn()
			.getRequest()
			.getSession(false);

		mvc.perform(post("/api/auth/logout").with(xsrf()).session(session)).andExpect(status().isNoContent());
		mvc.perform(get("/api/me").session(session)).andExpect(status().isUnauthorized());
	}

	@Test
	void wrongPasswordAndUnknownEmailGetTheSameGenericError() throws Exception {
		String email = uniqueEmail();
		mvc.perform(post("/api/auth/register").with(xsrf())
			.contentType(MediaType.APPLICATION_JSON)
			.content(registerJson(email, "Caio"))).andExpect(status().isCreated());

		for (String body : new String[] { """
				{"email":"%s","password":"senha-errada-000"}""".formatted(email), """
				{"email":"%s","password":"%s"}""".formatted(uniqueEmail(), PASSWORD) }) {
			mvc.perform(post("/api/auth/login").with(xsrf()).contentType(MediaType.APPLICATION_JSON).content(body))
				.andExpect(status().isUnauthorized())
				.andExpect(jsonPath("$.detail").value("E-mail ou senha inválidos."));
		}
	}

	@Test
	void duplicateEmailIsRejected() throws Exception {
		String email = uniqueEmail();
		mvc.perform(post("/api/auth/register").with(xsrf())
			.contentType(MediaType.APPLICATION_JSON)
			.content(registerJson(email, "Davi"))).andExpect(status().isCreated());

		mvc.perform(post("/api/auth/register").with(xsrf())
			.contentType(MediaType.APPLICATION_JSON)
			.content(registerJson(email.toUpperCase(), "Outro"))).andExpect(status().isConflict());
	}

	@Test
	void invalidRegistrationReturnsFieldErrors() throws Exception {
		mvc.perform(post("/api/auth/register").with(xsrf())
			.contentType(MediaType.APPLICATION_JSON)
			.content("""
					{"email":"nao-e-email","password":"curta","displayName":"","technicalLevel":null}
					"""))
			.andExpect(status().isBadRequest())
			.andExpect(jsonPath("$.fieldErrors.email").exists())
			.andExpect(jsonPath("$.fieldErrors.password").exists())
			.andExpect(jsonPath("$.fieldErrors.displayName").exists())
			.andExpect(jsonPath("$.fieldErrors.technicalLevel").exists());
	}

	@Test
	void postWithoutCsrfTokenIsForbidden() throws Exception {
		mvc.perform(post("/api/auth/register")
			.contentType(MediaType.APPLICATION_JSON)
			.content(registerJson(uniqueEmail(), "Eva"))).andExpect(status().isForbidden());
	}

	@Test
	void csrfEndpointIssuesReadableCookie() throws Exception {
		mvc.perform(get("/api/auth/csrf"))
			.andExpect(status().isNoContent())
			.andExpect(cookie().exists("XSRF-TOKEN"))
			.andExpect(cookie().httpOnly("XSRF-TOKEN", false));
	}

	@Test
	void protectedEndpointsRequireAuthentication() throws Exception {
		mvc.perform(get("/api/me")).andExpect(status().isUnauthorized());
		mvc.perform(get("/api/today")).andExpect(status().isUnauthorized());
	}

	@Test
	void profileCanBeUpdated() throws Exception {
		MockHttpSession session = registerAndLogin("Fabi");

		mvc.perform(put("/api/me/profile").with(xsrf()).session(session)
			.contentType(MediaType.APPLICATION_JSON)
			.content("""
					{"displayName":"Fabiana","technicalLevel":"MID","preferredLanguage":"PYTHON",
					 "dailyMinutes":30,"goals":"Entender bancos de dados"}
					"""))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.displayName").value("Fabiana"))
			.andExpect(jsonPath("$.preferredLanguage").value("PYTHON"))
			.andExpect(jsonPath("$.dailyMinutes").value(30));

		mvc.perform(put("/api/me/profile").with(xsrf()).session(session)
			.contentType(MediaType.APPLICATION_JSON)
			.content("""
					{"displayName":"Fabiana","technicalLevel":"MID","preferredLanguage":"COBOL","dailyMinutes":30}
					"""))
			.andExpect(status().isBadRequest());
	}

}
