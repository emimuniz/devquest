package dev.devquest.content;

import java.util.List;

import dev.devquest.content.ContentImporter.ImportReport;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnBooleanProperty;
import org.springframework.stereotype.Component;

/**
 * Importa o conteúdo na subida da aplicação. Conteúdo inválido impede a subida: o erro
 * aparece no CI (que roda os mesmos arquivos) antes de chegar a qualquer ambiente.
 */
@Component
@ConditionalOnBooleanProperty(name = "devquest.content.import-on-startup", matchIfMissing = true)
class ContentImportRunner implements ApplicationRunner {

	private static final Logger log = LoggerFactory.getLogger(ContentImportRunner.class);

	private final ContentLoader loader;

	private final ContentValidator validator;

	private final ContentImporter importer;

	ContentImportRunner(ContentLoader loader, ContentValidator validator, ContentImporter importer) {
		this.loader = loader;
		this.validator = validator;
		this.importer = importer;
	}

	@Override
	public void run(ApplicationArguments args) {
		ContentBundle bundle = loader.load();
		List<String> errors = validator.validate(bundle);
		if (!errors.isEmpty()) {
			throw new ContentException(errors);
		}
		ImportReport report = importer.importAll(bundle);
		log.info("Conteúdo importado: {} missões novas, {} atualizadas, {} sem mudanças, {} arquivadas",
				report.created(), report.updated(), report.unchanged(), report.archived());
	}

}
