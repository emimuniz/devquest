package dev.devquest.content;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import dev.devquest.catalog.domain.ContentStatus;
import dev.devquest.catalog.domain.PrerequisiteStrength;
import dev.devquest.catalog.domain.SourceType;
import dev.devquest.catalog.domain.ValidationStatus;
import dev.devquest.learning.domain.ChallengeFormat;
import dev.devquest.learning.domain.ClaimKind;
import dev.devquest.learning.domain.Difficulty;
import dev.devquest.learning.domain.StepKind;
import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/**
 * Formato dos arquivos YAML de conteúdo. Referências entre documentos usam slugs.
 */
public final class ContentDocuments {

	private static final String SLUG = "[a-z0-9]+(-[a-z0-9]+)*";

	private ContentDocuments() {
	}

	/** catalog.yaml */
	public record CatalogDoc(@NotEmpty List<@Valid TrackDoc> tracks, @NotEmpty List<@Valid ConceptDoc> concepts) {
	}

	public record TrackDoc(@NotBlank @Pattern(regexp = SLUG) String slug, @NotBlank @Size(max = 120) String title,
			@NotBlank @Size(max = 1000) String description, @Min(1) int position) {
	}

	public record ConceptDoc(@NotBlank String track, @NotBlank @Pattern(regexp = SLUG) String slug,
			@NotBlank @Size(max = 120) String title, @NotBlank @Size(max = 1000) String summary, @Min(1) int position,
			List<@Valid PrerequisiteDoc> prerequisites, List<@NotBlank String> sources) {

		public ConceptDoc {
			prerequisites = prerequisites == null ? List.of() : prerequisites;
			sources = sources == null ? List.of() : sources;
		}

	}

	public record PrerequisiteDoc(@NotBlank String concept, @NotNull PrerequisiteStrength strength) {
	}

	/** sources.yaml */
	public record SourcesDoc(@NotEmpty List<@Valid SourceDoc> sources) {
	}

	public record SourceDoc(@NotBlank @Pattern(regexp = SLUG) String slug, @NotBlank @Size(max = 300) String title,
			@Size(max = 200) String author, @NotBlank @Pattern(regexp = "https://.+") @Size(max = 1000) String url,
			@NotNull SourceType type, LocalDate publishedOn, @NotNull LocalDate accessedOn,
			@NotBlank @Size(max = 2000) String summary, @NotNull ValidationStatus validation) {
	}

	/** levels.yaml */
	public record LevelsDoc(@NotEmpty List<@Valid LevelDoc> levels) {
	}

	/**
	 * Um nível: aulas (missões que apontam para ele) → prova final sorteada do banco {@code exam} →
	 * projeto. Entregar o projeto libera o próximo nível.
	 */
	public record LevelDoc(@NotBlank @Pattern(regexp = SLUG) String slug, @Min(1) int position,
			@NotBlank @Size(max = 160) String title, @NotBlank @Size(max = 1000) String description,
			@NotNull @DecimalMin("0") @DecimalMax("10") BigDecimal passScore, @Min(1) int examQuestionCount,
			@NotEmpty List<@Valid QuestionDoc> exam, @NotNull @Valid ProjectDoc project) {
	}

	/** Questão de questionário ou prova: uma única alternativa correta e explicação para o feedback. */
	public record QuestionDoc(@NotBlank @Pattern(regexp = SLUG) String slug, @NotBlank String prompt,
			@NotBlank String explanation, @Size(min = 2) List<@Valid QuestionOptionDoc> options) {
	}

	public record QuestionOptionDoc(@NotBlank @Pattern(regexp = "[a-z]") String key, @NotBlank String text,
			boolean correct) {
	}

	public record ProjectDoc(@NotBlank @Pattern(regexp = SLUG) String slug, @NotBlank @Size(max = 160) String title,
			@NotBlank String brief, @NotEmpty List<@NotBlank String> requirements,
			@NotEmpty List<@NotBlank String> reflection) {
	}

	/** missions/**.yaml */
	public record MissionDoc(@NotBlank @Pattern(regexp = SLUG) String slug, @NotBlank String concept,
			@NotBlank String level,
			@NotBlank @Size(max = 160) String title, @NotBlank @Size(max = 500) String objective,
			@Min(1) @Max(240) int estimatedMinutes, @NotNull Difficulty difficulty, @Min(1) int position,
			@NotNull ContentStatus status, List<@NotBlank String> references, @NotEmpty List<@Valid StepDoc> steps,
			List<@Valid ChallengeDoc> challenges, List<@Valid QuestionDoc> quiz) {

		public MissionDoc {
			references = references == null ? List.of() : references;
			challenges = challenges == null ? List.of() : challenges;
			quiz = quiz == null ? List.of() : quiz;
		}

	}

	public record StepDoc(@NotNull StepKind kind, @NotBlank @Size(max = 160) String title, @NotNull ClaimKind claim,
			@NotBlank String body, List<@NotBlank String> sources, String challenge) {

		public StepDoc {
			sources = sources == null ? List.of() : sources;
		}

	}

	public record ChallengeDoc(@NotBlank @Pattern(regexp = SLUG) String slug, @NotNull ChallengeFormat format,
			@NotNull Difficulty difficulty, @NotBlank @Size(max = 500) String objective, @NotBlank String prompt,
			@NotBlank String criteria, @NotEmpty List<@NotBlank String> hints, @NotEmpty List<@Valid OptionDoc> options,
			@NotBlank String solution, @NotBlank String commonMistakes) {
	}

	public record OptionDoc(@NotBlank @Pattern(regexp = "[a-z]") String key, @NotBlank String text, boolean correct,
			@NotBlank String explanation) {
	}

}
