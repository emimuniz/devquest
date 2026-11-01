package dev.devquest.identity.infrastructure;

import dev.devquest.identity.application.Emails;
import dev.devquest.shared.security.AuthenticatedUser;

import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

@Service
class DatabaseUserDetailsService implements UserDetailsService {

	private final UserRepository users;

	DatabaseUserDetailsService(UserRepository users) {
		this.users = users;
	}

	@Override
	public UserDetails loadUserByUsername(String email) {
		return users.findByEmail(Emails.normalize(email))
			.filter(user -> !user.isDeleted())
			.map(user -> new AuthenticatedUser(user.getId(), user.getEmail(), user.getRole(), user.getPasswordHash()))
			.orElseThrow(() -> new UsernameNotFoundException("not found"));
	}

}
