package dev.devquest.identity.domain;

import java.time.Instant;
import java.util.UUID;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

@Entity
@Table(name = "user_profile")
public class UserProfile {

	@Id
	@Column(name = "user_id")
	private UUID userId;

	@Column(name = "display_name", nullable = false)
	private String displayName;

	@Enumerated(EnumType.STRING)
	@Column(name = "technical_level", nullable = false)
	private TechnicalLevel technicalLevel;

	@Enumerated(EnumType.STRING)
	@Column(name = "preferred_language", nullable = false)
	private ProgrammingLanguage preferredLanguage;

	@Column(name = "daily_minutes", nullable = false)
	private int dailyMinutes;

	@Column
	private String goals;

	@CreationTimestamp
	@Column(name = "created_at", nullable = false, updatable = false)
	private Instant createdAt;

	@UpdateTimestamp
	@Column(name = "updated_at", nullable = false)
	private Instant updatedAt;

	protected UserProfile() {
	}

	public UserProfile(UUID userId, String displayName, TechnicalLevel technicalLevel) {
		this.userId = userId;
		this.displayName = displayName;
		this.technicalLevel = technicalLevel;
		this.preferredLanguage = ProgrammingLanguage.JAVA;
		this.dailyMinutes = 20;
	}

	public void update(String displayName, TechnicalLevel technicalLevel, ProgrammingLanguage preferredLanguage,
			int dailyMinutes, String goals) {
		this.displayName = displayName;
		this.technicalLevel = technicalLevel;
		this.preferredLanguage = preferredLanguage;
		this.dailyMinutes = dailyMinutes;
		this.goals = goals;
	}

	public UUID getUserId() {
		return userId;
	}

	public String getDisplayName() {
		return displayName;
	}

	public TechnicalLevel getTechnicalLevel() {
		return technicalLevel;
	}

	public ProgrammingLanguage getPreferredLanguage() {
		return preferredLanguage;
	}

	public int getDailyMinutes() {
		return dailyMinutes;
	}

	public String getGoals() {
		return goals;
	}

}
