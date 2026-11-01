package dev.devquest.identity.infrastructure;

import java.util.UUID;

import dev.devquest.identity.domain.UserProfile;

import org.springframework.data.jpa.repository.JpaRepository;

public interface UserProfileRepository extends JpaRepository<UserProfile, UUID> {

}
