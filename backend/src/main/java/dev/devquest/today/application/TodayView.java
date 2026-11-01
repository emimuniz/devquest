package dev.devquest.today.application;

import dev.devquest.learning.application.MissionSummary;
import dev.devquest.levels.application.JourneyView.LevelView;
import dev.devquest.levels.application.JourneyView.NextStep;

/**
 * Tudo o que a barra do jogo precisa: o próximo passo (aula, prova ou projeto) e o nível atual.
 * {@code mission} é a aula recomendada quando o próximo passo é uma aula.
 */
public record TodayView(String displayName, MissionSummary mission, LevelView level, NextStep next) {

}
