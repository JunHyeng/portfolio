package com.akin.portfolio.domain.track;

import com.akin.portfolio.global.error.BusinessException;
import com.akin.portfolio.global.error.ErrorCode;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 방문 기록 (TA-2) — 로그인 없이 (SecurityConfig의 /api/public/**). 사용자 화면이 sendBeacon으로 보내고 응답은 읽지 않는다.
 * sendBeacon은 application/json이면 미리 확인(preflight)이 필요해 막히므로 본문은 text/plain에 JSON 글자. 둘 다 받는다.
 */
@RestController
@Tag(name = "공개")
public class TrackController {

	/** 본문 한도 2KB — 넘으면 413 */
	static final int MAX_BODY_BYTES = 2048;

	private final TrackService trackService;

	public TrackController(TrackService trackService) {
		this.trackService = trackService;
	}

	@PostMapping(value = "/api/public/track", consumes = {MediaType.TEXT_PLAIN_VALUE, MediaType.APPLICATION_JSON_VALUE})
	@Operation(summary = "방문 기록 1건 (text/plain JSON). 저장했든 제외했든 204")
	public ResponseEntity<Void> track(HttpServletRequest request) throws IOException {
		trackService.track(readBody(request), clientIp(request), request.getHeader(HttpHeaders.USER_AGENT));
		return ResponseEntity.noContent().build();
	}

	/** 한도 + 1바이트까지만 읽는다 — 큰 본문을 끝까지 메모리에 올리지 않게 */
	private static String readBody(HttpServletRequest request) throws IOException {
		if (request.getContentLengthLong() > MAX_BODY_BYTES) {
			throw new BusinessException(ErrorCode.TRACK_TOO_LARGE);
		}
		byte[] bytes = request.getInputStream().readNBytes(MAX_BODY_BYTES + 1);
		if (bytes.length > MAX_BODY_BYTES) {
			throw new BusinessException(ErrorCode.TRACK_TOO_LARGE);
		}
		return new String(bytes, StandardCharsets.UTF_8);
	}

	/** Render 프록시 뒤라 X-Forwarded-For의 첫 값, 없으면 연결 주소. 해시 계산에만 쓰고 저장·로그 안 함 */
	private static String clientIp(HttpServletRequest request) {
		String forwarded = request.getHeader("X-Forwarded-For");
		if (forwarded != null) {
			String first = forwarded.split(",", 2)[0].trim();
			if (!first.isEmpty()) {
				return first;
			}
		}
		return request.getRemoteAddr();
	}
}
