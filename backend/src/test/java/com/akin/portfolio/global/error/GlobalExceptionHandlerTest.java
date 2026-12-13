package com.akin.portfolio.global.error;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.not;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/** 예외가 3-9 API 명세의 실패 응답 { code, message, status (, errors) } 모양으로 나오는지 */
@SpringBootTest
@AutoConfigureMockMvc
@Import(GlobalExceptionHandlerTest.ErrorTestController.class)
@WithMockUser // 보안은 SecurityCorsTest에서 따로 확인 — 여기선 로그인한 상태로
class GlobalExceptionHandlerTest {

	@Autowired
	private MockMvc mockMvc;

	@Test
	void BusinessException은_ErrorCode의_상태와_코드로_응답한다() throws Exception {
		mockMvc.perform(get("/test/business"))
				.andExpect(status().isNotFound())
				.andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON))
				.andExpect(jsonPath("$.code").value("NOT_FOUND"))
				.andExpect(jsonPath("$.message").value("테스트 대상을 찾을 수 없습니다."))
				.andExpect(jsonPath("$.status").value(404))
				.andExpect(jsonPath("$.errors").doesNotExist());
	}

	@Test
	void 본문_검증_실패는_400과_필드별_errors() throws Exception {
		mockMvc.perform(post("/test/valid").contentType(MediaType.APPLICATION_JSON).content("{\"title\":\"\"}"))
				.andExpect(status().isBadRequest())
				.andExpect(jsonPath("$.code").value("INVALID_INPUT"))
				.andExpect(jsonPath("$.status").value(400))
				.andExpect(jsonPath("$.errors[0].field").value("title"))
				.andExpect(jsonPath("$.errors[0].message").value("제목을 입력해 주세요."));
	}

	@Test
	void 쿼리_값_검증_실패도_400과_errors() throws Exception {
		mockMvc.perform(get("/test/param").param("page", "0"))
				.andExpect(status().isBadRequest())
				.andExpect(jsonPath("$.code").value("INVALID_INPUT"))
				.andExpect(jsonPath("$.errors[0].field").value("page"));
	}

	@Test
	void 값_형식이_틀리면_400() throws Exception {
		mockMvc.perform(get("/test/param").param("page", "abc"))
				.andExpect(status().isBadRequest())
				.andExpect(jsonPath("$.code").value("INVALID_INPUT"));
	}

	@Test
	void 깨진_JSON은_400_INVALID_JSON() throws Exception {
		mockMvc.perform(post("/test/valid").contentType(MediaType.APPLICATION_JSON).content("{\"title\":"))
				.andExpect(status().isBadRequest())
				.andExpect(jsonPath("$.code").value("INVALID_JSON"));
	}

	@Test
	void 없는_주소는_404_NOT_FOUND() throws Exception {
		mockMvc.perform(get("/test/nothing-here"))
				.andExpect(status().isNotFound())
				.andExpect(jsonPath("$.code").value("NOT_FOUND"));
	}

	@Test
	void 요청_방식이_다르면_405() throws Exception {
		mockMvc.perform(post("/test/business"))
				.andExpect(status().isMethodNotAllowed())
				.andExpect(jsonPath("$.code").value("METHOD_NOT_ALLOWED"));
	}

	@Test
	void 예상_못_한_오류는_500이고_내부_메시지를_보여주지_않는다() throws Exception {
		mockMvc.perform(get("/test/boom"))
				.andExpect(status().isInternalServerError())
				.andExpect(jsonPath("$.code").value("INTERNAL_ERROR"))
				.andExpect(content().string(not(containsString("비밀 내부 정보"))));
	}

	/** 이 테스트에서만 쓰는 컨트롤러 */
	@RestController
	static class ErrorTestController {

		record TitleRequest(@NotBlank(message = "제목을 입력해 주세요.") String title) {
		}

		@GetMapping("/test/business")
		String business() {
			throw new BusinessException(ErrorCode.NOT_FOUND, "테스트 대상을 찾을 수 없습니다.");
		}

		@PostMapping("/test/valid")
		String valid(@Valid @RequestBody TitleRequest request) {
			return request.title();
		}

		@GetMapping("/test/param")
		int param(@RequestParam @Min(1) int page) {
			return page;
		}

		@GetMapping("/test/boom")
		String boom() {
			throw new IllegalStateException("비밀 내부 정보");
		}
	}
}
