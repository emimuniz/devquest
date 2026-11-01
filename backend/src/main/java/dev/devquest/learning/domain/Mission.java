package dev.devquest.learning.domain;

import java.util.UUID;

import dev.devquest.catalog.domain.ContentStatus;
import dev.devquest.catalog.domain.LearningConcept;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "mission")
public class Mission {

	@Id
	private UUID id;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "concept_id")
	private LearningConcept concept;

	@Column(nullable = false)
	private String slug;

	@Column(nullable = false)
	private String title;

	@Column(nullable = false)
	private String objective;

	@Column(name = "estimated_minutes", nullable = false)
	private int estimatedMinutes;

	@Enumerated(EnumType.STRING)
	@Column(nullable = false)
	private Difficulty difficulty;

	@Column(nullable = false)
	private int position;

	@Column(nullable = false)
	private int version;

	@Enumerated(EnumType.STRING)
	@Column(nullable = false)
	private ContentStatus status;

	protected Mission() {
	}

	public UUID getId() {
		return id;
	}

	public LearningConcept getConcept() {
		return concept;
	}

	public String getTitle() {
		return title;
	}

	public String getObjective() {
		return objective;
	}

	public int getEstimatedMinutes() {
		return estimatedMinutes;
	}

	public Difficulty getDifficulty() {
		return difficulty;
	}

	public int getVersion() {
		return version;
	}

}
