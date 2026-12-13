package com.akin.portfolio.global.security;

import com.akin.portfolio.global.error.ErrorCode;
import com.akin.portfolio.global.error.ErrorResponse;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import org.springframework.http.MediaType;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.stereotype.Component;
import tools.jackson.databind.json.JsonMapper;

/**
 * 로그인이 필요한 주소에 인증 없이 들어오면 401을 다른 오류와 같은 JSON 모양으로 응답한다.
 * (보안 필터에서 막히는 요청은 GlobalExceptionHandler까지 오지 않아서 따로 만든다)
 */
@Component
public class JsonAuthenticationEntryPoint implements AuthenticationEntryPoint {

	private final JsonMapper jsonMapper;

	public JsonAuthenticationEntryPoint(JsonMapper jsonMapper) {
		this.jsonMapper = jsonMapper;
	}

	@Override
	public void commence(HttpServletRequest request, HttpServletResponse response,
			AuthenticationException authException) throws IOException {
		ErrorResponse body = ErrorResponse.of(ErrorCode.UNAUTHORIZED);
		response.setStatus(body.status());
		response.setContentType(MediaType.APPLICATION_JSON_VALUE);
		response.setCharacterEncoding("UTF-8");
		jsonMapper.writeValue(response.getOutputStream(), body);
	}
}
