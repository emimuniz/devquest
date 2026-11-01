package dev.devquest.learning.application;

import java.util.List;

import dev.devquest.catalog.application.SourceView;

public record MissionDetail(MissionSummary mission, List<SourceView> sources) {

}
