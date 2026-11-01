package dev.devquest.learning.infrastructure;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import dev.devquest.catalog.domain.ContentStatus;
import dev.devquest.learning.domain.Mission;
import dev.devquest.learning.domain.UserMissionStatus;

import org.springframework.data.domain.Limit;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface MissionRepository extends JpaRepository<Mission, UUID> {

	@Query("""
			select m from Mission m join fetch m.concept c join fetch c.track
			where m.id = :id and m.status = :status
			""")
	Optional<Mission> findByIdAndStatus(UUID id, ContentStatus status);

	/**
	 * Próximas missões publicadas que o usuário ainda não concluiu, na ordem da trilha.
	 */
	@Query("""
			select m from Mission m join fetch m.concept c join fetch c.track t
			where m.status = :published
			  and not exists (
			    select 1 from UserMission um
			    where um.mission = m and um.userId = :userId and um.status = :completed)
			order by t.position, c.position, m.position
			""")
	List<Mission> findNotCompletedBy(UUID userId, ContentStatus published, UserMissionStatus completed, Limit limit);

	long countByConcept_Track_IdAndStatus(UUID trackId, ContentStatus status);

}
