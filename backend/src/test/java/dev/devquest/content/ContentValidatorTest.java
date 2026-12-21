package dev.devquest.content;

import java.util.ArrayList;
import java.util.List;
import java.util.function.UnaryOperator;

import dev.devquest.catalog.domain.ValidationStatus;
import dev.devquest.content.ContentBundle.MissionFile;
import dev.devquest.content.ContentDocuments.ChallengeDoc;
import dev.devquest.content.ContentDocuments.MissionDoc;
import dev.devquest.content.ContentDocuments.OptionDoc;
import dev.devquest.content.ContentDocuments.SourceDoc;
import dev.devquest.content.ContentDocuments.StepDoc;
import dev.devquest.learning.domain.ClaimKind;
import jakarta.validation.Validation;
import org.junit.jupiter.api.Test;

import org.springframework.core.io.support.PathMatchingResourcePatternResolver;

import static org.assertj.core.api.Assertions.assertThat;

class ContentValidatorTest {

	private final ContentValidator validator = new ContentValidator(
			Validation.buildDefaultValidatorFactory().getValidator());

	private final ContentBundle real = new ContentLoader(new PathMatchingResourcePatternResolver(), "classpath:content")
		.load();

	@Test
	void shippedContentIsValid() {
		assertThat(real.missions()).hasSize(12);
		assertThat(real.levels()).hasSize(3);
		assertThat(validator.validate(real)).isEmpty();
	}

	@Test
	void factualStepWithoutSourcesIsRejected() {
		ContentBundle bundle = withFirstMission(m -> withSteps(m, steps -> {
			StepDoc s = steps.get(1);
			steps.set(1, new StepDoc(s.kind(), s.title(), ClaimKind.FACT, s.body(), List.of(), s.challenge()));
		}));

		assertThat(validator.validate(bundle)).anyMatch(e -> e.contains("FACT precisa citar fontes"));
	}

	@Test
	void stepCitingSourceOutsideMissionReferencesIsRejected() {
		ContentBundle bundle = withFirstMission(m -> withSteps(m, steps -> {
			StepDoc s = steps.get(1);
			steps.set(1, new StepDoc(s.kind(), s.title(), s.claim(), s.body(), List.of("pg-transaction-iso"),
					s.challenge()));
		}));

		assertThat(validator.validate(bundle)).anyMatch(e -> e.contains("não está nas referências da missão"));
	}

	@Test
	void missingPedagogicalStepIsRejected() {
		ContentBundle bundle = withFirstMission(m -> withSteps(m, steps -> steps.removeIf(s -> s.kind().name().equals("INTERNALS"))));

		assertThat(validator.validate(bundle)).anyMatch(e -> e.contains("falta a etapa INTERNALS"));
	}

	@Test
	void stepsOutOfOrderAreRejected() {
		ContentBundle bundle = withFirstMission(m -> withSteps(m, steps -> steps.add(0, steps.remove(steps.size() - 1))));

		assertThat(validator.validate(bundle)).anyMatch(e -> e.contains("fora da ordem pedagógica"));
	}

	@Test
	void challengeWithoutCorrectOptionIsRejected() {
		ContentBundle bundle = withFirstMission(m -> {
			List<ChallengeDoc> challenges = new ArrayList<>(m.challenges());
			ChallengeDoc c = challenges.get(0);
			List<OptionDoc> wrongOnly = c.options().stream()
				.map(o -> new OptionDoc(o.key(), o.text(), false, o.explanation()))
				.toList();
			challenges.set(0, new ChallengeDoc(c.slug(), c.format(), c.difficulty(), c.objective(), c.prompt(),
					c.criteria(), c.hints(), wrongOnly, c.solution(), c.commonMistakes()));
			return new MissionDoc(m.slug(), m.concept(), m.level(), m.title(), m.objective(), m.estimatedMinutes(),
					m.difficulty(), m.position(), m.status(), m.references(), m.steps(), challenges, m.quiz());
		});

		assertThat(validator.validate(bundle)).anyMatch(e -> e.contains("ao menos uma alternativa correta"));
	}

	@Test
	void publishedMissionCannotCiteUnverifiedSource() {
		List<SourceDoc> sources = real.sources().stream()
			.map(s -> s.slug().equals("pg-btree") ? new SourceDoc(s.slug(), s.title(), s.author(), s.url(), s.type(),
					s.publishedOn(), s.accessedOn(), s.summary(), ValidationStatus.UNVERIFIED) : s)
			.toList();
		ContentBundle bundle = new ContentBundle(real.catalog(), real.levels(), sources, real.missions());

		assertThat(validator.validate(bundle)).anyMatch(e -> e.contains("fonte não verificada 'pg-btree'"));
	}

	@Test
	void publishedLessonWithoutQuizIsRejected() {
		ContentBundle bundle = withFirstMission(m -> new MissionDoc(m.slug(), m.concept(), m.level(), m.title(),
				m.objective(), m.estimatedMinutes(), m.difficulty(), m.position(), m.status(), m.references(), m.steps(),
				m.challenges(), m.quiz().subList(0, 2)));

		assertThat(validator.validate(bundle)).anyMatch(e -> e.contains("questionário com ao menos 3 questões"));
	}

	@Test
	void examPoolSmallerThanDrawIsRejected() {
		var level = real.levels().get(0);
		var small = new ContentDocuments.LevelDoc(level.slug(), level.position(), level.title(), level.description(),
				level.passScore(), level.examQuestionCount(), level.exam().subList(0, 5), level.project());
		List<ContentDocuments.LevelDoc> levels = new ArrayList<>(real.levels());
		levels.set(0, small);
		ContentBundle bundle = new ContentBundle(real.catalog(), levels, real.sources(), real.missions());

		assertThat(validator.validate(bundle)).anyMatch(e -> e.contains("o banco da prova tem 5 questões"));
	}

	@Test
	void questionWithTwoCorrectOptionsIsRejected() {
		ContentBundle bundle = withFirstMission(m -> {
			var first = m.quiz().get(0);
			var twoCorrect = new ContentDocuments.QuestionDoc(first.slug(), first.prompt(), first.explanation(),
					first.options().stream().map(o -> new ContentDocuments.QuestionOptionDoc(o.key(), o.text(), true)).toList());
			List<ContentDocuments.QuestionDoc> quiz = new ArrayList<>(m.quiz());
			quiz.set(0, twoCorrect);
			return new MissionDoc(m.slug(), m.concept(), m.level(), m.title(), m.objective(), m.estimatedMinutes(),
					m.difficulty(), m.position(), m.status(), m.references(), m.steps(), m.challenges(), quiz);
		});

		assertThat(validator.validate(bundle)).anyMatch(e -> e.contains("exatamente uma alternativa correta"));
	}

	private ContentBundle withFirstMission(UnaryOperator<MissionDoc> change) {
		List<MissionFile> missions = new ArrayList<>(real.missions());
		MissionFile first = missions.get(0);
		missions.set(0, new MissionFile(first.file(), first.hash(), change.apply(first.mission())));
		return new ContentBundle(real.catalog(), real.levels(), real.sources(), missions);
	}

	private static MissionDoc withSteps(MissionDoc m, java.util.function.Consumer<List<StepDoc>> change) {
		List<StepDoc> steps = new ArrayList<>(m.steps());
		change.accept(steps);
		return new MissionDoc(m.slug(), m.concept(), m.level(), m.title(), m.objective(), m.estimatedMinutes(),
				m.difficulty(), m.position(), m.status(), m.references(), steps, m.challenges(), m.quiz());
	}

}
