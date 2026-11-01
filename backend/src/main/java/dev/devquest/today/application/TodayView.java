package dev.devquest.today.application;

import dev.devquest.learning.application.MissionSummary;

/**
 * Tudo o que a tela "Hoje" precisa em uma única resposta.
 * {@code mission} é nulo quando não há missão publicada pendente.
 */
public record TodayView(String displayName, MissionSummary mission, IndividualProgress progress) {

	public record IndividualProgress(long completedMissions, TrackProgress currentTrack) {
	}

	public record TrackProgress(String title, long completedMissions, long totalMissions) {
	}

}
