package dev.devquest.content;

import java.util.List;
import java.util.UUID;

import dev.devquest.ApiTestSupport;
import dev.devquest.content.ContentBundle.MissionFile;
import dev.devquest.content.ContentDocuments.CatalogDoc;
import dev.devquest.content.ContentDocuments.MissionDoc;
import dev.devquest.content.ContentDocuments.TrackDoc;
import dev.devquest.content.ContentImporter.ImportReport;
import org.junit.jupiter.api.Test;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.simple.JdbcClient;

import static org.assertj.core.api.Assertions.assertThat;

class ContentImporterTest extends ApiTestSupport {

	private static final String PUBLISHED_STEPS = """
			select count(*) from mission_step s join mission m on m.id = s.mission_id where m.status = 'PUBLISHED'
			""";

	@Autowired
	ContentLoader loader;

	@Autowired
	ContentImporter importer;

	@Autowired
	JdbcClient jdbc;

	@Test
	void startupImportedTheShippedMissionsWithStepsChallengesAndSources() {
		assertThat(count("select count(*) from mission where status = 'PUBLISHED'")).isEqualTo(12);
		assertThat(count("select count(*) from mission where status = 'PUBLISHED' and level_id is null")).isZero();
		assertThat(count("select count(*) from level")).isEqualTo(3);
		assertThat(count("select count(*) from project")).isEqualTo(3);
		assertThat(count(PUBLISHED_STEPS)).isEqualTo(23 + 9 * 7);
		assertThat(count("select count(*) from challenge c join mission m on m.id = c.mission_id where m.status = 'PUBLISHED'"))
			.isEqualTo(8 + 9 * 2);
		assertThat(count("""
				select count(*) from challenge c join mission m on m.id = c.mission_id
				where m.status = 'PUBLISHED' and not exists (select 1 from challenge_option o where o.challenge_id = c.id and o.correct)
				""")).isZero();
		assertThat(count("""
				select count(*) from mission m
				where m.status = 'PUBLISHED' and not exists (select 1 from mission_source s where s.mission_id = m.id)
				""")).isZero();
	}

	@Test
	void reimportingUnchangedContentChangesNothing() {
		ImportReport report = importer.importAll(loader.load());

		assertThat(report).isEqualTo(new ImportReport(0, 0, 12, 0));
	}

	@Test
	void changedMissionGetsNewVersionAndKeepsChallengeIds() {
		ContentBundle real = loader.load();
		MissionFile original = real.missions().get(0);
		ContentBundle testOnly = testTrackBundle(real, original.mission(), "hash-1");

		importer.importAll(testOnly);
		UUID missionId = testMissionId();
		List<UUID> challengeIdsBefore = challengeIds(missionId);

		ImportReport report = importer.importAll(testTrackBundle(real, original.mission(), "hash-2"));

		assertThat(report.updated()).isEqualTo(1);
		assertThat(jdbc.sql("select version from mission where id = :id").param("id", missionId).query(Integer.class).single())
			.isEqualTo(2);
		assertThat(challengeIds(missionId)).containsExactlyInAnyOrderElementsOf(challengeIdsBefore);
	}

	/**
	 * Uma trilha isolada, com a missão em rascunho, para não interferir nas missões reais.
	 */
	private static ContentBundle testTrackBundle(ContentBundle real, MissionDoc base, String hash) {
		var concept = real.catalog().concepts().stream().filter(c -> c.slug().equals(base.concept())).findFirst().orElseThrow();
		var testConcept = new ContentDocuments.ConceptDoc("teste-importador", "conceito-teste", concept.title(),
				concept.summary(), 1, List.of(), List.of());
		var catalog = new CatalogDoc(List.of(new TrackDoc("teste-importador", "Trilha de teste", "Usada só em testes.", 99)),
				List.of(testConcept));
		var mission = new MissionDoc("missao-teste", "conceito-teste", base.level(), base.title(), base.objective(),
				base.estimatedMinutes(), base.difficulty(), 1, dev.devquest.catalog.domain.ContentStatus.DRAFT,
				base.references(), base.steps(), base.challenges(), List.of());
		return new ContentBundle(catalog, real.levels(), real.sources(),
				List.of(new MissionFile("missao-teste.yaml", hash, mission)));
	}

	private UUID testMissionId() {
		return jdbc.sql("select id from mission where slug = 'missao-teste'").query(UUID.class).single();
	}

	private List<UUID> challengeIds(UUID missionId) {
		return jdbc.sql("select id from challenge where mission_id = :id").param("id", missionId).query(UUID.class).list();
	}

	private long count(String sql) {
		return jdbc.sql(sql).query(Long.class).single();
	}

}
