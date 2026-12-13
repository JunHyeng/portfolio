package com.akin.portfolio.domain.auth;

import com.akin.portfolio.domain.auth.dto.LoginResponse;
import com.akin.portfolio.global.error.BusinessException;
import com.akin.portfolio.global.error.ErrorCode;
import com.akin.portfolio.global.security.AdminProperties;
import com.akin.portfolio.global.security.JwtProvider;
import com.akin.portfolio.global.security.LoginAttemptService;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Duration;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

/**
 * 관리자 로그인 (3-9 POST /api/auth/login). 계정은 설정값 1개(AdminProperties), 맞으면 JWT 발급.
 * - 잠겨 있으면(5번 연속 실패) 비밀번호가 맞아도 429
 * - 아이디가 틀려도 비밀번호 해시 비교를 똑같이 해서, 응답 시간으로 아이디를 알아내지 못하게
 */
@Service
public class AuthService {

	/** BCrypt는 72바이트까지만 비교한다 — 더 길면 Spring이 예외를 던지므로 그냥 실패로 본다 */
	private static final int BCRYPT_MAX_BYTES = 72;

	private final AdminProperties admin;
	private final PasswordEncoder passwordEncoder;
	private final JwtProvider jwtProvider;
	private final LoginAttemptService loginAttempts;

	public AuthService(AdminProperties admin, PasswordEncoder passwordEncoder, JwtProvider jwtProvider,
			LoginAttemptService loginAttempts) {
		this.admin = admin;
		this.passwordEncoder = passwordEncoder;
		this.jwtProvider = jwtProvider;
		this.loginAttempts = loginAttempts;
	}

	public LoginResponse login(String username, String password) {
		throwIfLocked();

		boolean usernameMatches = MessageDigest.isEqual(
				username.getBytes(StandardCharsets.UTF_8), admin.username().getBytes(StandardCharsets.UTF_8));
		boolean passwordMatches = passwordMatches(password);

		if (!(usernameMatches && passwordMatches)) {
			loginAttempts.recordFailure();
			throwIfLocked(); // 방금 5번째 실패였으면 바로 잠김 안내
			throw new BusinessException(ErrorCode.LOGIN_FAILED,
					ErrorCode.LOGIN_FAILED.getMessage() + " (잠기기 전 남은 시도 " + loginAttempts.remainingAttempts() + "번)");
		}

		loginAttempts.recordSuccess();
		JwtProvider.IssuedToken token = jwtProvider.issue(admin.username());
		return new LoginResponse(token.value(), token.expiresInSeconds());
	}

	private boolean passwordMatches(String password) {
		if (password.getBytes(StandardCharsets.UTF_8).length > BCRYPT_MAX_BYTES) {
			passwordEncoder.matches("", admin.passwordHash()); // 시간 맞추기용
			return false;
		}
		return passwordEncoder.matches(password, admin.passwordHash());
	}

	private void throwIfLocked() {
		Duration remaining = loginAttempts.remainingLock();
		if (!remaining.isZero()) {
			long minutes = Math.max(1, (remaining.toSeconds() + 59) / 60); // 올림, 최소 1분
			throw new BusinessException(ErrorCode.LOGIN_LOCKED,
					"로그인 시도가 너무 많습니다. " + minutes + "분 뒤에 다시 시도해 주세요.");
		}
	}
}
