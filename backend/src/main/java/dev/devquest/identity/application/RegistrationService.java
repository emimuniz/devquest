package dev.devquest.identity.application;

import java.nio.charset.StandardCharsets;

import dev.devquest.identity.domain.TechnicalLevel;
import dev.devquest.identity.domain.User;
import dev.devquest.identity.domain.UserProfile;
import dev.devquest.identity.infrastructure.UserProfileRepository;
import dev.devquest.identity.infrastructure.UserRepository;
import dev.devquest.shared.error.ConflictException;
import dev.devquest.shared.error.InvalidInputException;
import dev.devquest.shared.security.AuthenticatedUser;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class RegistrationService {

	// Limite do BCrypt: bytes além disso seriam ignorados silenciosamente.
	private static final int MAX_PASSWORD_BYTES = 72;

	private final UserRepository users;

	private final UserProfileRepository profiles;

	private final PasswordEncoder passwordEncoder;

	RegistrationService(UserRepository users, UserProfileRepository profiles, PasswordEncoder passwordEncoder) {
		this.users = users;
		this.profiles = profiles;
		this.passwordEncoder = passwordEncoder;
	}

	@Transactional
	public AuthenticatedUser register(String email, String password, String displayName, TechnicalLevel level) {
		if (password.getBytes(StandardCharsets.UTF_8).length > MAX_PASSWORD_BYTES) {
			throw new InvalidInputException("password", "A senha é longa demais.");
		}
		String normalizedEmail = Emails.normalize(email);
		if (users.existsByEmail(normalizedEmail)) {
			throw new ConflictException("Já existe uma conta com este e-mail.");
		}
		User user = users.save(new User(normalizedEmail, passwordEncoder.encode(password)));
		profiles.save(new UserProfile(user.getId(), displayName.trim(), level));
		return new AuthenticatedUser(user.getId(), user.getEmail(), user.getRole(), null);
	}

}
