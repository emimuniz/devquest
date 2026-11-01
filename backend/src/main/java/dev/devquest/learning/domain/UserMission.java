package dev.devquest.learning.domain;

import java.time.Instant;
import java.util.UUID;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

/**
 * Progresso privado de um usuário em uma missão. Guarda a versão do conteúdo
 * para que mudanças futuras na missão não reescrevam o histórico.
 */
@Entity
@Table(name = "user_mission")
public class UserMission {

	@Id
	@GeneratedValue(strategy = GenerationType.UUID)
	private UUID id;

	@Column(name = "user_id", nullable = false, updatable = false)
	private UUID userId;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "mission_id", updatable = false)
	private Mission mission;

	@Column(name = "mission_version", nullable = false)
	private int missionVersion;

	@Enumerated(EnumType.STRING)
	@Column(nullable = false)
	private UserMissionStatus status;

	@Column(name = "current_step", nullable = false)
	private int currentStep;

	@CreationTimestamp
	@Column(name = "started_at", nullable = false, updatable = false)
	private Instant startedAt;

	@Column(name = "completed_at")
	private Instant completedAt;

	@UpdateTimestamp
	@Column(name = "updated_at", nullable = false)
	private Instant updatedAt;

	protected UserMission() {
	}

	public UserMission(UUID userId, Mission mission) {
		this.userId = userId;
		this.mission = mission;
		this.missionVersion = mission.getVersion();
		this.status = UserMissionStatus.IN_PROGRESS;
	}

	public void moveTo(int step) {
		this.currentStep = step;
	}

	public void complete(int lastStep) {
		if (status != UserMissionStatus.COMPLETED) {
			status = UserMissionStatus.COMPLETED;
			completedAt = Instant.now();
		}
		currentStep = lastStep;
	}

	public Mission getMission() {
		return mission;
	}

	public UserMissionStatus getStatus() {
		return status;
	}

	public int getCurrentStep() {
		return currentStep;
	}

}
