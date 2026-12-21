package dev.devquest.learning.infrastructure;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import dev.devquest.learning.domain.ChallengeFormat;
import dev.devquest.learning.domain.Difficulty;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;

/**
 * Leitura do conteúdo dos desafios (gabarito incluído). Quem decide o que o usuário pode ver é a
 * camada de aplicação.
 */
@Component
public class ChallengeContentQueries {

	private final JdbcClient jdbc;

	ChallengeContentQueries(JdbcClient jdbc) {
		this.jdbc = jdbc;
	}

	public record ChallengeContent(UUID id, int missionVersion, ChallengeFormat format, Difficulty difficulty,
			String objective, String prompt, String criteria, String solution, String commonMistakes,
			List<Option> options, List<String> hints) {

		public Optional<Option> option(String key) {
			return options.stream().filter(o -> o.key().equals(key)).findFirst();
		}

	}

	public record Option(String key, String text, boolean correct, String explanation) {
	}

	private record ChallengeRow(UUID id, int missionVersion, ChallengeFormat format, Difficulty difficulty,
			String objective, String prompt, String criteria, String solution, String commonMistakes) {
	}

	/** Apenas desafios de missões publicadas. */
	public Optional<ChallengeContent> findPublished(UUID challengeId) {
		return jdbc.sql("""
				select c.id, m.version as mission_version, c.format, c.difficulty, c.objective, c.prompt,
				       c.evaluation_criteria as criteria, c.solution, c.common_mistakes
				from challenge c join mission m on m.id = c.mission_id
				where c.id = :id and m.status = 'PUBLISHED'
				""")
			.param("id", challengeId)
			.query(ChallengeRow.class)
			.optional()
			.map(row -> new ChallengeContent(row.id(), row.missionVersion(), row.format(), row.difficulty(),
					row.objective(), row.prompt(), row.criteria(), row.solution(), row.commonMistakes(),
					options(row.id()), hints(row.id())));
	}

	private List<Option> options(UUID challengeId) {
		return jdbc.sql("""
				select option_key as key, text, correct, explanation from challenge_option
				where challenge_id = :id order by position
				""")
			.param("id", challengeId)
			.query(Option.class)
			.list();
	}

	private List<String> hints(UUID challengeId) {
		return jdbc.sql("select text from challenge_hint where challenge_id = :id order by position")
			.param("id", challengeId)
			.query(String.class)
			.list();
	}

}
