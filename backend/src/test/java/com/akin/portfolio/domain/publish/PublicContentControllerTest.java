package com.akin.portfolio.domain.publish;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.matchesPattern;
import static org.hamcrest.Matchers.not;
import static org.hamcrest.Matchers.hasItem;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Set;
import java.util.TreeSet;
import org.junit.jupiter.api.Assumptions;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

/**
 * T10-4 — GET /api/public/content (로그인 없이). dev DB 샘플(프로젝트 공개 7 + 비공개 1, 경력 5, 자격증 5, 기술 13, 링크 1).
 * 응답 모양이 프론트 SiteContent 타입(= content.sample.json)과 같은지도 본다. 테스트마다 되돌린다.
 */
@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class PublicContentControllerTest {

	private static final String URL = "/api/public/content";
	/** 프론트 샘플 — 백엔드 폴더에서 테스트를 돌릴 때의 상대 경로 */
	private static final Path FRONT_SAMPLE = Path.of("../frontend/src/content/content.sample.json");

	@Autowired
	private MockMvc mockMvc;

	@Autowired
	private JdbcTemplate jdbc;

	@Autowired
	private JsonMapper jsonMapper;

	private JsonNode fetch() throws Exception {
		String body = mockMvc.perform(get(URL)).andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
		return jsonMapper.readTree(body);
	}

	private static Set<String> keys(JsonNode node) {
		return new TreeSet<>(node.propertyNames());
	}

	@Test
	void 로그인_없이_200_공개_데이터_전체() throws Exception {
		mockMvc.perform(get(URL))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.profile.nameEn").value("JUNHYUNG LEE"))
				.andExpect(jsonPath("$.projects", hasSize(7)))
				.andExpect(jsonPath("$.careers", hasSize(5)))
				.andExpect(jsonPath("$.certificates", hasSize(5)))
				.andExpect(jsonPath("$.skills", hasSize(13)))
				.andExpect(jsonPath("$.links", hasSize(1)))
				.andExpect(jsonPath("$.generatedAt").value(matchesPattern("\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}(\\.\\d+)?Z")));
	}

	@Test
	void 프로젝트는_공개만_순서대로_order는_1부터() throws Exception {
		mockMvc.perform(get(URL))
				.andExpect(jsonPath("$.projects[*].slug", not(hasItem("draft-project"))))
				.andExpect(jsonPath("$.projects[*].order", contains(1, 2, 3, 4, 5, 6, 7)))
				.andExpect(jsonPath("$.projects[0].slug").value("akin-portfolio"))
				.andExpect(jsonPath("$.projects[0].stack", contains("React", "TypeScript", "GSAP", "Spring Boot", "JPA", "PostgreSQL")))
				.andExpect(jsonPath("$.projects[0].images", hasSize(0)))
				.andExpect(jsonPath("$.projects[0].contributions").value(matchesPattern("(?s)- 내가 맡은 기능 1.*\\n- 내가 맡은 기능 2.*")));
	}

	@Test
	void 중간_프로젝트를_비공개로_돌리면_order가_빈칸_없이_다시_매겨진다() throws Exception {
		jdbc.update("UPDATE project SET published = FALSE WHERE slug = 'second-project'");

		mockMvc.perform(get(URL))
				.andExpect(jsonPath("$.projects", hasSize(6)))
				.andExpect(jsonPath("$.projects[*].slug", not(hasItem("second-project"))))
				.andExpect(jsonPath("$.projects[1].slug").value("third-project"))
				.andExpect(jsonPath("$.projects[*].order", contains(1, 2, 3, 4, 5, 6)));
	}

	@Test
	void 이미지는_순서대로_주소와_설명만() throws Exception {
		Long id = jdbc.queryForObject("SELECT id FROM project WHERE slug = 'akin-portfolio'", Long.class);
		jdbc.update("""
				INSERT INTO project_image (project_id, url, alt, sort_order, created_at, updated_at) VALUES
				(?, 'https://img/2.webp', '둘째', 2, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
				(?, 'https://img/1.webp', '첫째', 1, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)""", id, id);

		JsonNode images = fetch().get("projects").get(0).get("images");

		assertThat(images).hasSize(2);
		assertThat(images.get(0).get("alt").asString()).isEqualTo("첫째");
		assertThat(keys(images.get(0))).containsExactly("alt", "url");
	}

	@Test
	void 목록은_모두_순서대로_종류와_수준은_글자() throws Exception {
		mockMvc.perform(get(URL))
				.andExpect(jsonPath("$.careers[0].company").value("케이와이파트너스"))
				.andExpect(jsonPath("$.careers[4].company").value("아이에스에프넷코리아"))
				.andExpect(jsonPath("$.certificates[0].type").value("EDUCATION"))
				.andExpect(jsonPath("$.skills[0].name").value("HTML"))
				.andExpect(jsonPath("$.skills[0].level").value("WORK"))
				.andExpect(jsonPath("$.links[0].url").value("https://github.com/JunHyeng"));
	}

	@Test
	void 관리용_값은_나가지_않는다() throws Exception {
		JsonNode content = fetch();

		for (String list : new String[] {"projects", "careers", "certificates", "skills", "links"}) {
			assertThat(keys(content.get(list).get(0)))
					.as(list)
					.doesNotContain("id", "published", "sortOrder", "createdAt", "updatedAt");
		}
		assertThat(keys(content.get("profile"))).doesNotContain("id", "updatedAt");
	}

	@Test
	void 응답_모양이_프론트_샘플_JSON과_같다() throws Exception {
		Assumptions.assumeTrue(Files.exists(FRONT_SAMPLE), "프론트 폴더가 없는 환경(백엔드만 빌드)에서는 건너뜀");
		JsonNode sample = jsonMapper.readTree(FRONT_SAMPLE.toFile());
		JsonNode content = fetch();

		assertThat(keys(content)).isEqualTo(keys(sample));
		assertThat(keys(content.get("profile"))).isEqualTo(keys(sample.get("profile")));
		for (String list : new String[] {"projects", "careers", "certificates", "skills", "links"}) {
			assertThat(keys(content.get(list).get(0))).as(list).isEqualTo(keys(sample.get(list).get(0)));
		}
	}

	@Test
	void 프로필_행이_없으면_404() throws Exception {
		jdbc.update("DELETE FROM profile");

		mockMvc.perform(get(URL))
				.andExpect(status().isNotFound())
				.andExpect(jsonPath("$.code").value("PROFILE_NOT_FOUND"));
	}
}
