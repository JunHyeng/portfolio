package com.akin.portfolio.domain.auth;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.containsInAnyOrder;
import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.akin.portfolio.global.security.JwtConfig;
import com.akin.portfolio.global.security.LoginAttemptService;
import com.nimbusds.jose.jwk.source.ImmutableSecret;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
import javax.crypto.spec.SecretKeySpec;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.security.oauth2.jwt.NimbusJwtEncoder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import tools.jackson.databind.json.JsonMapper;

/**
 * T11-1 — 로그인·토큰. @WithMockUser 없이 진짜 JWT로 확인한다 (dev 계정 admin / admin1234).
 * 잠금 상태는 서버 메모리라 테스트마다 초기화한다.
 */
@SpringBootTest
@AutoConfigureMockMvc
class AuthControllerTest {

	private static final String LOGIN = "/api/auth/login";
	private static final String ME = "/api/auth/me";

	@Autowired
	private MockMvc mockMvc;

	@Autowired
	private JsonMapper jsonMapper;

	@Autowired
	private JwtEncoder jwtEncoder;

	@Autowired
	private JwtDecoder jwtDecoder;

	@Autowired
	private LoginAttemptService loginAttempts;

	@BeforeEach
	@AfterEach
	void resetLock() {
		loginAttempts.reset();
	}

	private ResultActions login(String username, String password) throws Exception {
		String body = jsonMapper.writeValueAsString(new java.util.LinkedHashMap<>(java.util.Map.of(
				"username", username, "password", password)));
		return mockMvc.perform(post(LOGIN).contentType(MediaType.APPLICATION_JSON).content(body));
	}

	private String token() throws Exception {
		String body = login("admin", "admin1234").andReturn().getResponse().getContentAsString();
		return jsonMapper.readTree(body).get("accessToken").asString();
	}

	private ResultActions withToken(String path, String token) throws Exception {
		return mockMvc.perform(get(path).header(HttpHeaders.AUTHORIZATION, "Bearer " + token));
	}

	private String sign(JwtEncoder encoder, String issuer, Instant issuedAt, Instant expiresAt) {
		JwtClaimsSet claims = JwtClaimsSet.builder()
				.issuer(issuer).subject("admin").issuedAt(issuedAt).expiresAt(expiresAt).build();
		return encoder.encode(JwtEncoderParameters.from(JwsHeader.with(MacAlgorithm.HS256).build(), claims))
				.getTokenValue();
	}

	// ── 로그인 ──

	@Test
	void 맞는_계정이면_2시간짜리_토큰() throws Exception {
		login("admin", "admin1234")
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.accessToken").isString())
				.andExpect(jsonPath("$.expiresIn").value(7200));

		Jwt jwt = jwtDecoder.decode(token());
		assertThat(jwt.getSubject()).isEqualTo("admin");
		assertThat(jwt.getClaimAsString("iss")).isEqualTo(JwtConfig.ISSUER);
		assertThat(Duration.between(jwt.getIssuedAt(), jwt.getExpiresAt())).isEqualTo(Duration.ofHours(2));
	}

	@Test
	void 비밀번호나_아이디가_틀리면_401_LOGIN_FAILED와_남은_횟수() throws Exception {
		login("admin", "wrong")
				.andExpect(status().isUnauthorized())
				.andExpect(jsonPath("$.code").value("LOGIN_FAILED"))
				.andExpect(jsonPath("$.message").value(containsString("남은 시도 4번")));
		login("someone", "admin1234")
				.andExpect(status().isUnauthorized())
				.andExpect(jsonPath("$.message").value(containsString("남은 시도 3번")));
	}

	@Test
	void 다섯_번_틀리면_429_잠긴_동안엔_맞는_비밀번호도_429() throws Exception {
		for (int i = 0; i < 4; i++) {
			login("admin", "wrong").andExpect(status().isUnauthorized());
		}
		login("admin", "wrong")
				.andExpect(status().isTooManyRequests())
				.andExpect(jsonPath("$.code").value("LOGIN_LOCKED"))
				.andExpect(jsonPath("$.message").value(containsString("5분 뒤")));

		login("admin", "admin1234").andExpect(status().isTooManyRequests());
	}

	@Test
	void 성공하면_실패_횟수가_초기화된다() throws Exception {
		for (int i = 0; i < 4; i++) {
			login("admin", "wrong");
		}
		login("admin", "admin1234").andExpect(status().isOk());

		login("admin", "wrong").andExpect(jsonPath("$.message").value(containsString("남은 시도 4번")));
	}

	@Test
	void 빈_칸은_400_필드별_메시지() throws Exception {
		login("", " ")
				.andExpect(status().isBadRequest())
				.andExpect(jsonPath("$.code").value("INVALID_INPUT"))
				.andExpect(jsonPath("$.errors[*].field", containsInAnyOrder("username", "password")));
	}

	@Test
	void 비밀번호가_72바이트를_넘으면_500이_아니라_401() throws Exception {
		login("admin", "가".repeat(30)) // 90바이트
				.andExpect(status().isUnauthorized())
				.andExpect(jsonPath("$.code").value("LOGIN_FAILED"));
	}

	@Test
	void 로그인_주소에_GET은_405() throws Exception {
		mockMvc.perform(get(LOGIN)).andExpect(status().isMethodNotAllowed());
	}

	// ── 토큰 사용 ──

	@Test
	void 토큰으로_me와_관리자_API를_부를_수_있다() throws Exception {
		String token = token();

		withToken(ME, token).andExpect(status().isOk()).andExpect(jsonPath("$.username").value("admin"));
		withToken("/api/admin/projects", token).andExpect(status().isOk());
	}

	@Test
	void 토큰이_없으면_401() throws Exception {
		mockMvc.perform(get(ME))
				.andExpect(status().isUnauthorized())
				.andExpect(jsonPath("$.code").value("UNAUTHORIZED"));
	}

	@Test
	void 잘못된_토큰은_모두_같은_JSON_401() throws Exception {
		String good = token();
		String[] parts = good.split("\\.");
		String tamperedSignature = parts[0] + "." + parts[1] + "." + new StringBuilder(parts[2]).reverse();

		Instant now = Instant.now();
		String expired = sign(jwtEncoder, JwtConfig.ISSUER, now.minus(Duration.ofHours(3)), now.minus(Duration.ofHours(1)));
		String otherIssuer = sign(jwtEncoder, "someone-else", now, now.plus(Duration.ofHours(1)));
		NimbusJwtEncoder otherKey = new NimbusJwtEncoder(new ImmutableSecret<>(new SecretKeySpec(
				"another-secret-that-is-long-enough-0123456789".getBytes(StandardCharsets.UTF_8), "HmacSHA256")));
		String otherSecret = sign(otherKey, JwtConfig.ISSUER, now, now.plus(Duration.ofHours(1)));

		for (String bad : new String[] {"not-a-jwt", tamperedSignature, expired, otherIssuer, otherSecret}) {
			withToken(ME, bad)
					.andExpect(status().isUnauthorized())
					.andExpect(jsonPath("$.code").value("UNAUTHORIZED"))
					.andExpect(jsonPath("$.status").value(401));
		}
	}

	@Test
	void 공개_주소는_토큰_없이도_그대로() throws Exception {
		mockMvc.perform(get("/api/public/content")).andExpect(status().isOk());
	}
}
