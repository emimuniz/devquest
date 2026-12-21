package dev.devquest.learning.application;

import java.util.UUID;

import dev.devquest.learning.application.ChallengeView.AttemptView;
import dev.devquest.learning.application.ChallengeView.OptionFeedback;
import dev.devquest.learning.application.ChallengeView.OptionView;
import dev.devquest.learning.application.ChallengeView.Resolution;
import dev.devquest.learning.infrastructure.ChallengeContentQueries;
import dev.devquest.learning.infrastructure.ChallengeContentQueries.ChallengeContent;
import dev.devquest.learning.infrastructure.ChallengeContentQueries.Option;
import dev.devquest.learning.infrastructure.UserChallengeStore;
import dev.devquest.learning.infrastructure.UserChallengeStore.State;
import dev.devquest.shared.error.InvalidInputException;
import dev.devquest.shared.error.NotFoundException;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Desafios de múltipla escolha com avaliação determinística. Quem não sabe a resposta nunca fica
 * preso: pode pedir dicas uma a uma e, a qualquer momento, a solução comentada.
 */
@Service
public class ChallengeService {

	private final ChallengeContentQueries content;

	private final UserChallengeStore store;

	ChallengeService(ChallengeContentQueries content, UserChallengeStore store) {
		this.content = content;
		this.store = store;
	}

	@Transactional(readOnly = true)
	public ChallengeView view(UUID userId, UUID challengeId) {
		return view(userId, find(challengeId));
	}

	@Transactional
	public ChallengeView revealHint(UUID userId, UUID challengeId) {
		ChallengeContent challenge = find(challengeId);
		store.revealNextHint(userId, challengeId, challenge.hints().size());
		return view(userId, challenge);
	}

	@Transactional
	public ChallengeView answer(UUID userId, UUID challengeId, String optionKey) {
		ChallengeContent challenge = find(challengeId);
		Option option = challenge.option(optionKey)
			.orElseThrow(() -> new InvalidInputException("option", "Escolha uma das alternativas."));
		State state = store.state(userId, challengeId);
		store.recordAttempt(userId, challengeId, challenge.missionVersion(), option.key(), option.correct(),
				state.hintsRevealed(), state.solutionRevealed());
		// Acertar depois de ver a solução é prática, não evidência de que já sabia.
		if (option.correct() && !state.solutionRevealed()) {
			store.markSolved(userId, challengeId);
		}
		return view(userId, challenge);
	}

	@Transactional
	public ChallengeView revealSolution(UUID userId, UUID challengeId) {
		ChallengeContent challenge = find(challengeId);
		store.markSolutionRevealed(userId, challengeId);
		return view(userId, challenge);
	}

	private ChallengeContent find(UUID challengeId) {
		return content.findPublished(challengeId).orElseThrow(() -> new NotFoundException("Desafio não encontrado."));
	}

	private ChallengeView view(UUID userId, ChallengeContent challenge) {
		State state = store.state(userId, challenge.id());
		ChallengeStatus status = state.solved() ? ChallengeStatus.SOLVED
				: state.solutionRevealed() ? ChallengeStatus.SOLUTION_REVEALED : ChallengeStatus.OPEN;
		Resolution resolution = state.resolved() ? new Resolution(challenge.criteria(), challenge.solution(),
				challenge.commonMistakes(),
				challenge.options().stream().map(o -> new OptionFeedback(o.key(), o.correct(), o.explanation())).toList())
				: null;
		return new ChallengeView(challenge.id(), challenge.format(), challenge.difficulty(), challenge.objective(),
				challenge.prompt(), challenge.options().stream().map(o -> new OptionView(o.key(), o.text())).toList(),
				challenge.hints().size(), challenge.hints().subList(0, Math.min(state.hintsRevealed(), challenge.hints().size())),
				store.attempts(userId, challenge.id()).stream().map(a -> {
					Option chosen = challenge.option(a.selectedOption()).orElseThrow();
					return new AttemptView(a.selectedOption(), a.correct(), chosen.explanation(), a.afterSolution());
				}).toList(), status, resolution);
	}

}
