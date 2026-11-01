package dev.devquest.identity.web;

import java.util.UUID;

import dev.devquest.identity.domain.ProgrammingLanguage;
import dev.devquest.identity.domain.TechnicalLevel;
import dev.devquest.identity.domain.UserProfile;
import dev.devquest.shared.security.AuthenticatedUser;

record MeResponse(UUID id, String email, String displayName, TechnicalLevel technicalLevel,
		ProgrammingLanguage preferredLanguage, int dailyMinutes, String goals) {

	static MeResponse of(AuthenticatedUser user, UserProfile profile) {
		return new MeResponse(user.id(), user.getUsername(), profile.getDisplayName(), profile.getTechnicalLevel(),
				profile.getPreferredLanguage(), profile.getDailyMinutes(), profile.getGoals());
	}

}
