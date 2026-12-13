package com.akin.portfolio.global.security;

import java.time.Clock;
import java.time.Instant;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.stereotype.Component;

/** 로그인에 성공한 관리자에게 줄 액세스 토큰을 만든다 (HS256, 유효 2시간, sub = 아이디) */
@Component
public class JwtProvider {

	private final JwtEncoder jwtEncoder;
	private final JwtProperties properties;
	private final Clock clock;

	@Autowired
	public JwtProvider(JwtEncoder jwtEncoder, JwtProperties properties) {
		this(jwtEncoder, properties, Clock.systemUTC());
	}

	/** 테스트에서 시각을 고정할 때 */
	JwtProvider(JwtEncoder jwtEncoder, JwtProperties properties, Clock clock) {
		this.jwtEncoder = jwtEncoder;
		this.properties = properties;
		this.clock = clock;
	}

	/** 발급한 토큰과 유효 시간(초) */
	public record IssuedToken(String value, long expiresInSeconds) {
	}

	public IssuedToken issue(String username) {
		Instant now = Instant.now(clock);
		JwtClaimsSet claims = JwtClaimsSet.builder()
				.issuer(JwtConfig.ISSUER)
				.subject(username)
				.issuedAt(now)
				.expiresAt(now.plus(properties.expiresIn()))
				.build();
		JwsHeader header = JwsHeader.with(MacAlgorithm.HS256).build();
		String token = jwtEncoder.encode(JwtEncoderParameters.from(header, claims)).getTokenValue();
		return new IssuedToken(token, properties.expiresIn().toSeconds());
	}
}
