package com.akin.portfolio.domain.auth;

import com.akin.portfolio.domain.auth.dto.LoginRequest;
import com.akin.portfolio.domain.auth.dto.LoginResponse;
import com.akin.portfolio.domain.auth.dto.MeResponse;
import com.akin.portfolio.global.config.OpenApiConfig;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** 인증 API (3-9) — 로그인은 누구나, 토큰 확인은 로그인한 사람만 */
@RestController
@RequestMapping("/api/auth")
@Tag(name = "인증")
public class AuthController {

	private final AuthService authService;

	public AuthController(AuthService authService) {
		this.authService = authService;
	}

	@PostMapping("/login")
	@Operation(summary = "로그인 → JWT (2시간). 5번 연속 실패하면 5분 잠김(429)")
	public LoginResponse login(@Valid @RequestBody LoginRequest request) {
		return authService.login(request.username(), request.password());
	}

	@GetMapping("/me")
	@Operation(summary = "토큰 확인 (로그인한 아이디)")
	@SecurityRequirement(name = OpenApiConfig.BEARER_AUTH)
	public MeResponse me(Authentication authentication) {
		return new MeResponse(authentication.getName());
	}
}
