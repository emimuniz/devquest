package dev.devquest.shared.security;

import java.io.Serial;
import java.util.Collection;
import java.util.List;
import java.util.UUID;

import org.springframework.security.core.CredentialsContainer;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

/**
 * Principal guardado na sessão. Contém apenas o necessário para autorização;
 * dados de perfil são sempre lidos do banco.
 */
public final class AuthenticatedUser implements UserDetails, CredentialsContainer {

	@Serial
	private static final long serialVersionUID = 1L;

	private final UUID id;

	private final String email;

	private final String role;

	private String passwordHash;

	public AuthenticatedUser(UUID id, String email, String role, String passwordHash) {
		this.id = id;
		this.email = email;
		this.role = role;
		this.passwordHash = passwordHash;
	}

	public UUID id() {
		return id;
	}

	@Override
	public String getUsername() {
		return email;
	}

	@Override
	public String getPassword() {
		return passwordHash;
	}

	@Override
	public Collection<? extends GrantedAuthority> getAuthorities() {
		return List.of(new SimpleGrantedAuthority("ROLE_" + role));
	}

	@Override
	public void eraseCredentials() {
		passwordHash = null;
	}

}
