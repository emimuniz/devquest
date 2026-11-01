package dev.devquest.learning.infrastructure;

import java.util.Optional;
import java.util.UUID;

import dev.devquest.learning.domain.UserMission;
import dev.devquest.learning.domain.UserMissionStatus;

import org.springframework.data.jpa.repository.JpaRepository;

/**
 * Todas as consultas exigem o userId: o progresso de missão é sempre privado.
 */
public interface UserMissionRepository extends JpaRepository<UserMission, UUID> {

	Optional<UserMission> findByUserIdAndMission_Id(UUID userId, UUID missionId);

	Optional<UserMission> findFirstByUserIdAndStatusOrderByUpdatedAtDesc(UUID userId, UserMissionStatus status);

	long countByUserIdAndStatus(UUID userId, UserMissionStatus status);

	long countByUserIdAndStatusAndMission_Concept_Track_Id(UUID userId, UserMissionStatus status, UUID trackId);

}
