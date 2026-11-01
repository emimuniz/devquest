package dev.devquest.catalog.application;

import java.util.List;
import java.util.UUID;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;

/**
 * Consultas de leitura sobre fontes. Fontes são públicas dentro da plataforma: não há dado privado aqui.
 */
@Component
public class SourceQueries {

	private final JdbcClient jdbc;

	SourceQueries(JdbcClient jdbc) {
		this.jdbc = jdbc;
	}

	public List<SourceView> forMission(UUID missionId) {
		return jdbc.sql("""
				select s.title, s.author, s.url, s.source_type as type, s.published_on, s.accessed_on, s.validation_status
				from mission_source ms join source s on s.id = ms.source_id
				where ms.mission_id = :mission
				order by ms.position
				""")
			.param("mission", missionId)
			.query(SourceView.class)
			.list();
	}

}
