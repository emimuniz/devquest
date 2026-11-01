package dev.devquest.catalog.application;

import java.time.LocalDate;

import dev.devquest.catalog.domain.SourceType;
import dev.devquest.catalog.domain.ValidationStatus;

public record SourceView(String title, String author, String url, SourceType type, LocalDate publishedOn,
		LocalDate accessedOn, ValidationStatus validationStatus) {

}
