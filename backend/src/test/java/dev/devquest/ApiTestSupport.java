package dev.devquest;

import java.util.UUID;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import jakarta.servlet.http.Cookie;

import org.springframework.http.MediaType;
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

}
