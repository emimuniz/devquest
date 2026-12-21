package dev.devquest.content;

import java.util.List;

import dev.devquest.content.ContentDocuments.CatalogDoc;
import dev.devquest.content.ContentDocuments.LevelDoc;
import dev.devquest.content.ContentDocuments.MissionDoc;
import dev.devquest.content.ContentDocuments.SourceDoc;

/**
 * Todo o conteúdo carregado dos arquivos, pronto para validação e importação.
 */
public record ContentBundle(CatalogDoc catalog, List<LevelDoc> levels, List<SourceDoc> sources,
		List<MissionFile> missions) {

	/**
	 * @param file nome do arquivo de origem, usado nas mensagens de erro
	 * @param hash SHA-256 do arquivo; uma mudança gera nova versão da missão
	 */
	public record MissionFile(String file, String hash, MissionDoc mission) {
	}

}
