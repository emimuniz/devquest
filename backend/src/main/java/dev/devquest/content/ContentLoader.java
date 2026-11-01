package dev.devquest.content;

import java.io.IOException;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Comparator;
import java.util.HexFormat;
import java.util.List;

import dev.devquest.content.ContentBundle.MissionFile;
import dev.devquest.content.ContentDocuments.CatalogDoc;
import dev.devquest.content.ContentDocuments.LevelsDoc;
import dev.devquest.content.ContentDocuments.MissionDoc;
import dev.devquest.content.ContentDocuments.SourcesDoc;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.DeserializationFeature;
import tools.jackson.dataformat.yaml.YAMLMapper;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.support.ResourcePatternResolver;
import org.springframework.stereotype.Component;

/**
 * Lê catalog.yaml, levels.yaml, sources.yaml e missions/**.yaml do diretório de conteúdo.
 */
@Component
public class ContentLoader {

	private final YAMLMapper yaml = YAMLMapper.builder()
		.enable(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES)
		.enable(DeserializationFeature.FAIL_ON_NULL_FOR_PRIMITIVES)
		.build();

	private final ResourcePatternResolver resolver;

	private final String location;

	ContentLoader(ResourcePatternResolver resolver,
			@Value("${devquest.content.location:classpath:content}") String location) {
		this.resolver = resolver;
		this.location = location;
	}

	public ContentBundle load() {
		CatalogDoc catalog = read(resolver.getResource(location + "/catalog.yaml"), CatalogDoc.class);
		LevelsDoc levels = read(resolver.getResource(location + "/levels.yaml"), LevelsDoc.class);
		SourcesDoc sources = read(resolver.getResource(location + "/sources.yaml"), SourcesDoc.class);
		List<MissionFile> missions = new ArrayList<>();
		for (Resource resource : missionResources()) {
			byte[] bytes = bytes(resource);
			missions.add(new MissionFile(resource.getFilename(), sha256(bytes), parse(resource, bytes, MissionDoc.class)));
		}
		return new ContentBundle(catalog, levels.levels(), sources.sources(), missions);
	}

	private List<Resource> missionResources() {
		try {
			Resource[] found = resolver.getResources(location + "/missions/**/*.yaml");
			return Arrays.stream(found).sorted(Comparator.comparing(r -> String.valueOf(r.getFilename()))).toList();
		}
		catch (IOException ex) {
			throw new ContentException("Não foi possível listar as missões em " + location, ex);
		}
	}

	private <T> T read(Resource resource, Class<T> type) {
		return parse(resource, bytes(resource), type);
	}

	private <T> T parse(Resource resource, byte[] bytes, Class<T> type) {
		try {
			return yaml.readValue(bytes, type);
		}
		catch (JacksonException ex) {
			throw new ContentException(resource.getFilename() + ": YAML inválido: " + ex.getOriginalMessage(), ex);
		}
	}

	private static byte[] bytes(Resource resource) {
		try (var in = resource.getInputStream()) {
			return in.readAllBytes();
		}
		catch (IOException ex) {
			throw new ContentException("Não foi possível ler " + resource.getDescription(), ex);
		}
	}

	private static String sha256(byte[] bytes) {
		try {
			return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(bytes));
		}
		catch (NoSuchAlgorithmException ex) {
			throw new IllegalStateException(ex);
		}
	}

}
