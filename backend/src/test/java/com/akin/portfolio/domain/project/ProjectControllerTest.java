package com.akin.portfolio.domain.project;

import static org.hamcrest.Matchers.containsInAnyOrder;
import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.matchesPattern;
import static org.hamcrest.Matchers.nullValue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;
import java.util.stream.IntStream;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.test.context.support.WithAnonymousUser;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.transaction.annotation.Transactional;

/**
 * T9-3 — 관리자 프로젝트 API (3-9). dev DB(샘플 8개: 공개 7 + 비공개 1)로 실제 흐름을 확인한다.
 * JWT 로그인(T11-1) 전이라 @WithMockUser로 "로그인한 상태"를 흉내 낸다. 각 테스트는 끝나면 되돌린다.
 */
@SpringBootTest
@AutoConfigureMockMvc
@Transactional
@WithMockUser
class ProjectControllerTest {

	private static final String BASE = "/api/admin/projects";

	@Autowired
	private MockMvc mockMvc;

	@Autowired
	private JdbcTemplate jdbc;

	/** 올바른 요청 본문 — slug만 바꿔 쓴다 */
	private static String body(String slug) {
		return """
				{
				  "slug": "%s",
				  "title": "  새 프로젝트  ",
				  "summary": "한 줄 요약",
				  "period": "2027.01 – 2027.02",
				  "team": "개인",
				  "role": "백엔드",
				  "stack": ["Java", " Spring Boot "],
				  "coverUrl": "",
				  "images": [{ "url": "https://img.example.com/1.webp", "alt": "메인 화면" }],
				  "problem": "문제",
				  "contributions": "- 기여",
				  "troubleshooting": "### 문제\\n내용",
				  "results": "결과",
				  "githubUrl": "https://github.com/JunHyeng/x",
				  "demoUrl": null,
				  "published": true
				}
				""".formatted(slug);
	}

	private Long idOf(String slug) {
		return jdbc.queryForObject("SELECT id FROM project WHERE slug = ?", Long.class, slug);
	}

	private List<Long> idsInOrder() {
		return jdbc.queryForList("SELECT id FROM project ORDER BY sort_order", Long.class);
	}

	private ResultActions send(MockHttpServletRequestBuilder request,
			String json) throws Exception {
		return mockMvc.perform(request.contentType(MediaType.APPLICATION_JSON).content(json));
	}

	private static void expectError(ResultActions result, int status, String code) throws Exception {
		result.andExpect(status().is(status))
				.andExpect(jsonPath("$.code").value(code))
				.andExpect(jsonPath("$.status").value(status));
	}

	// ── 인증 ──

	@Test
	@WithAnonymousUser // 이 테스트만 로그인 안 한 상태
	void 로그인하지_않으면_401() throws Exception {
		expectError(mockMvc.perform(get(BASE)), 401, "UNAUTHORIZED");
		expectError(send(post(BASE), body("new-one")), 401, "UNAUTHORIZED");
	}

	// ── 목록 · 상세 ──

	@Test
	void 목록은_비공개까지_순서대로_한_줄_요약() throws Exception {
		mockMvc.perform(get(BASE))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$", hasSize(8)))
				.andExpect(jsonPath("$[0].slug").value("akin-portfolio"))
				.andExpect(jsonPath("$[0].sortOrder").value(1))
				.andExpect(jsonPath("$[0].published").value(true))
				.andExpect(jsonPath("$[0].updatedAt").value(matchesPattern("\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}.*")))
				.andExpect(jsonPath("$[0].stack", hasSize(6)))
				.andExpect(jsonPath("$[0].stack[0]").value("React"))
				.andExpect(jsonPath("$[0].coverUrl").hasJsonPath())
				.andExpect(jsonPath("$[0].images").doesNotExist())
				.andExpect(jsonPath("$[7].slug").value("draft-project"))
				.andExpect(jsonPath("$[7].published").value(false));
	}

	@Test
	void 상세는_모든_값을_준다() throws Exception {
		mockMvc.perform(get(BASE + "/" + idOf("akin-portfolio")))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.title").value("Akin Portfolio"))
				.andExpect(jsonPath("$.stack[0]").value("React"))
				.andExpect(jsonPath("$.images", hasSize(0)))
				.andExpect(jsonPath("$.contributions").value(containsString("\n- 내가 맡은 기능 2")))
				.andExpect(jsonPath("$.demoUrl").value(nullValue()));
	}

	@Test
	void 없는_id는_404_숫자가_아닌_id는_400() throws Exception {
		expectError(mockMvc.perform(get(BASE + "/999999")), 404, "PROJECT_NOT_FOUND");
		expectError(mockMvc.perform(get(BASE + "/abc")), 400, "INVALID_INPUT");
	}

	// ── 생성 ──

	@Test
	void 생성하면_201과_주소를_주고_비공개로_맨_뒤에_저장된다() throws Exception {
		send(post(BASE), body("new-one"))
				.andExpect(status().isCreated())
				.andExpect(header().string("Location", matchesPattern("/api/admin/projects/\\d+")))
				.andExpect(jsonPath("$.slug").value("new-one"))
				.andExpect(jsonPath("$.title").value("새 프로젝트")) // 앞뒤 공백 정리
				.andExpect(jsonPath("$.stack[1]").value("Spring Boot"))
				.andExpect(jsonPath("$.coverUrl").value(nullValue())) // 빈 주소 → null
				.andExpect(jsonPath("$.images[0].alt").value("메인 화면"))
				.andExpect(jsonPath("$.published").value(false)) // 요청의 published: true는 무시
				.andExpect(jsonPath("$.sortOrder").value(9));
	}

	@Test
	void 글자_칸을_빼고_보내면_빈_문자열로_저장된다() throws Exception {
		send(post(BASE), """
				{ "slug": "minimal", "title": "최소" }
				""")
				.andExpect(status().isCreated())
				.andExpect(jsonPath("$.summary").value(""))
				.andExpect(jsonPath("$.problem").value(""))
				.andExpect(jsonPath("$.stack", hasSize(0)))
				.andExpect(jsonPath("$.images", hasSize(0)))
				.andExpect(jsonPath("$.githubUrl").value(nullValue()));
	}

	@Test
	void 잘못된_값은_400과_필드별_메시지() throws Exception {
		ResultActions result = send(post(BASE), """
				{
				  "slug": "My Portfolio",
				  "title": " ",
				  "stack": ["Java", ""],
				  "githubUrl": "github.com/JunHyeng",
				  "images": [{ "url": "ftp://x/1.png", "alt": "" }]
				}
				""");

		expectError(result, 400, "INVALID_INPUT");
		result.andExpect(jsonPath("$.errors[*].field",
				containsInAnyOrder("slug", "title", "stack[1]", "githubUrl", "images[0].url", "images[0].alt")));
		result.andExpect(jsonPath("$.errors[?(@.field == 'slug')].message")
				.value("slug는 영문 소문자·숫자·하이픈만 쓸 수 있습니다. (예: my-portfolio)"));
		result.andExpect(jsonPath("$.errors[?(@.field == 'images[0].alt')].message")
				.value("이미지 설명(대체 텍스트)을 입력해 주세요."));
	}

	@Test
	void slug_규칙_경계값() throws Exception {
		for (String bad : List.of("-start", "end-", "double--hyphen", "UPPER", "한글", "under_score")) {
			expectError(send(post(BASE), body(bad)), 400, "INVALID_INPUT");
		}
		send(post(BASE), body("a1-b2-c3")).andExpect(status().isCreated());
	}

	@Test
	void 길이_제한을_넘으면_400() throws Exception {
		String longTitle = "가".repeat(101);
		expectError(send(post(BASE), """
				{ "slug": "long", "title": "%s" }
				""".formatted(longTitle)), 400, "INVALID_INPUT");
		String tooManyImages = IntStream.range(0, 11)
				.mapToObj(i -> "{ \"url\": \"https://img/" + i + ".webp\", \"alt\": \"" + i + "\" }")
				.collect(Collectors.joining(",", "[", "]"));
		expectError(send(post(BASE), """
				{ "slug": "many", "title": "많음", "images": %s }
				""".formatted(tooManyImages)), 400, "INVALID_INPUT");
	}

	@Test
	void 이미_있는_slug로_생성하면_409() throws Exception {
		ResultActions result = send(post(BASE), body("akin-portfolio"));

		expectError(result, 409, "SLUG_DUPLICATED");
		result.andExpect(jsonPath("$.message").value(containsString("akin-portfolio")));
	}

	@Test
	void 깨진_JSON은_400_INVALID_JSON() throws Exception {
		expectError(send(post(BASE), "{ \"slug\": "), 400, "INVALID_JSON");
	}

	// ── 전체 수정 ──

	@Test
	void 전체_수정은_값만_바꾸고_공개_여부와_순서는_그대로() throws Exception {
		send(put(BASE + "/" + idOf("akin-portfolio")), body("akin-portfolio"))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.title").value("새 프로젝트"))
				.andExpect(jsonPath("$.stack", hasSize(2)))
				.andExpect(jsonPath("$.published").value(true))
				.andExpect(jsonPath("$.sortOrder").value(1));
	}

	@Test
	void 수정_오류_없는_id_404_다른_slug_409_잘못된_값_400() throws Exception {
		expectError(send(put(BASE + "/999999"), body("x")), 404, "PROJECT_NOT_FOUND");
		expectError(send(put(BASE + "/" + idOf("second-project")), body("akin-portfolio")), 409, "SLUG_DUPLICATED");
		expectError(send(put(BASE + "/" + idOf("second-project")), "{ \"slug\": \"ok\" }"), 400, "INVALID_INPUT");
	}

	// ── 공개 토글 ──

	@Test
	void 공개_여부를_바꾼다() throws Exception {
		send(patch(BASE + "/" + idOf("draft-project") + "/visibility"), "{ \"published\": true }")
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.slug").value("draft-project"))
				.andExpect(jsonPath("$.published").value(true));
	}

	@Test
	void 공개_여부가_없으면_400_없는_id는_404() throws Exception {
		ResultActions result = send(patch(BASE + "/" + idOf("draft-project") + "/visibility"), "{}");
		expectError(result, 400, "INVALID_INPUT");
		result.andExpect(jsonPath("$.errors[0].field").value("published"));

		expectError(send(patch(BASE + "/999999/visibility"), "{ \"published\": true }"), 404, "PROJECT_NOT_FOUND");
	}

	// ── 순서 변경 ──

	@Test
	void 순서를_바꾸면_새_순서의_목록을_준다() throws Exception {
		List<Long> ids = idsInOrder();
		List<Long> reordered = new ArrayList<>(ids.subList(1, ids.size()));
		reordered.add(ids.getFirst()); // 첫 번째를 맨 뒤로

		send(put(BASE + "/order"), "{ \"ids\": " + reordered + " }")
				.andExpect(status().isOk())
				.andExpect(jsonPath("$", hasSize(8)))
				.andExpect(jsonPath("$[7].slug").value("akin-portfolio"))
				.andExpect(jsonPath("$[7].sortOrder").value(8));
	}

	@Test
	void 순서_목록이_비었거나_전체와_다르면_400() throws Exception {
		ResultActions empty = send(put(BASE + "/order"), "{ \"ids\": [] }");
		expectError(empty, 400, "INVALID_INPUT");
		empty.andExpect(jsonPath("$.errors[0].field").value("ids"));

		ResultActions partial = send(put(BASE + "/order"), "{ \"ids\": " + idsInOrder().subList(0, 3) + " }");
		expectError(partial, 400, "INVALID_INPUT");
		partial.andExpect(jsonPath("$.message").value(containsString("모든 프로젝트")));
	}

	// ── 삭제 ──

	@Test
	void 삭제하면_204_이후_상세는_404() throws Exception {
		Long id = idOf("third-project");

		mockMvc.perform(delete(BASE + "/" + id)).andExpect(status().isNoContent());

		expectError(mockMvc.perform(get(BASE + "/" + id)), 404, "PROJECT_NOT_FOUND");
		expectError(mockMvc.perform(delete(BASE + "/" + id)), 404, "PROJECT_NOT_FOUND");
	}
}
