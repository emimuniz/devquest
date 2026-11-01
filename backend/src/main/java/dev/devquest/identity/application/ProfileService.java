package dev.devquest.identity.application;

import java.util.UUID;

import dev.devquest.identity.domain.ProgrammingLanguage;
import dev.devquest.identity.domain.TechnicalLevel;
import dev.devquest.identity.domain.UserProfile;
import dev.devquest.identity.infrastructure.UserProfileRepository;
import dev.devquest.shared.error.NotFoundException;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ProfileService {

	private final UserProfileRepository profiles;

	ProfileService(UserProfileRepository profiles) {
		this.profiles = profiles;
	}

	@Transactional(readOnly = true)
	public UserProfile get(UUID userId) {
		return profiles.findById(userId).orElseThrow(() -> new NotFoundException("Perfil não encontrado."));
	}

	@Transactional
	public UserProfile update(UUID userId, String displayName, TechnicalLevel level, ProgrammingLanguage language,
			int dailyMinutes, String goals) {
		UserProfile profile = get(userId);
		String normalizedGoals = (goals == null || goals.isBlank()) ? null : goals.trim();
		profile.update(displayName.trim(), level, language, dailyMinutes, normalizedGoals);
		return profile;
	}

}
