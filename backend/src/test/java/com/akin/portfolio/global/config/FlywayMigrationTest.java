package com.akin.portfolio.global.config;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.annotation.Transactional;

/**
 * T8-3 — dev 프로필에서 Flyway가 V1(테이블) + R(샘플 데이터)를 넣는지, DB 제약 조건이 동작하는지.
 * 각 테스트는 끝나면 되돌린다(@Transactional) → 다른 테스트가 보는 샘플 데이터는 그대로.
 */
@SpringBootTest
@Transactional
class FlywayMigrationTest {

	private static final String NOW = "CURRENT_TIMESTAMP, CURRENT_TIMESTAMP";

	@Autowired
	private JdbcTemplate jdbc;

	private int count(String table) {
		return jdbc.queryForObject("SELECT COUNT(*) FROM " + table, Integer.class);
	}

	@Test
	void V1과_dev_샘플_데이터가_적용된다() {
		List<String> scripts = jdbc.queryForList(
				"SELECT script FROM \"flyway_schema_history\" WHERE type = 'SQL' AND success = TRUE ORDER BY installed_rank", String.class);
		assertThat(scripts).containsExactly("V1__init.sql", "V2__page_view.sql", "R__dev_sample_data.sql");
	}

	@Test
	void 프로필은_1행이고_기본값이_들어_있다() {
		assertThat(count("profile")).isEqualTo(1);
		assertThat(jdbc.queryForObject("SELECT name_en FROM profile", String.class)).isEqualTo("JUNHYUNG LEE");
		assertThat(jdbc.queryForObject("SELECT photo_url FROM profile", String.class)).isNull();
	}

	@Test
	void 샘플_데이터_개수가_content_sample_json과_같다() {
		assertThat(count("career")).isEqualTo(5);
		assertThat(count("certificate")).isEqualTo(5);
		assertThat(count("skill")).isEqualTo(13);
		assertThat(count("link")).isEqualTo(1);
		assertThat(count("project")).isEqualTo(8);
		assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM project WHERE published = TRUE", Integer.class)).isEqualTo(7);
		assertThat(count("project_image")).isZero();
		assertThat(count("publish_log")).isZero();
	}

	@Test
	void 기술_태그는_넣은_순서대로_읽힌다() {
		List<String> stack = jdbc.queryForList("""
				SELECT s.name FROM project_stack s JOIN project p ON p.id = s.project_id
				WHERE p.slug = 'akin-portfolio' ORDER BY s.sort_order""", String.class);
		assertThat(stack).containsExactly("React", "TypeScript", "GSAP", "Spring Boot", "JPA", "PostgreSQL");
	}

	@Test
	void 마크다운_줄바꿈이_그대로_저장된다() {
		String contributions = jdbc.queryForObject(
				"SELECT contributions FROM project WHERE slug = 'akin-portfolio'", String.class);
		assertThat(contributions).startsWith("- 내가 맡은 기능 1").contains("\n- 내가 맡은 기능 2");
	}

	@Test
	void slug가_같으면_저장되지_않는다() {
		assertThatThrownBy(() -> jdbc.update("""
				INSERT INTO project (slug, title, summary, period, team, role, problem, contributions, troubleshooting,
				                     results, sort_order, created_at, updated_at)
				VALUES ('akin-portfolio', 'dup', '', '', '', '', '', '', '', '', 99, %s)""".formatted(NOW)))
				.isInstanceOf(DataIntegrityViolationException.class);
	}

	@Test
	void 정해진_값이_아닌_기술_수준과_자격증_종류는_거부된다() {
		assertThatThrownBy(() -> jdbc.update(
				"INSERT INTO skill (name, level, sort_order, created_at, updated_at) VALUES ('X', 'EXPERT', 99, " + NOW + ")"))
				.isInstanceOf(DataIntegrityViolationException.class);
		assertThatThrownBy(() -> jdbc.update(
				"INSERT INTO certificate (name, type, acquired_at, sort_order, created_at, updated_at) VALUES ('X', 'AWARD', '', 99, " + NOW + ")"))
				.isInstanceOf(DataIntegrityViolationException.class);
	}

	@Test
	void 새_프로젝트는_기본이_비공개다() {
		jdbc.update("""
				INSERT INTO project (slug, title, summary, period, team, role, problem, contributions, troubleshooting,
				                     results, sort_order, created_at, updated_at)
				VALUES ('new-one', 'New', '', '', '', '', '', '', '', '', 99, %s)""".formatted(NOW));
		assertThat(jdbc.queryForObject("SELECT published FROM project WHERE slug = 'new-one'", Boolean.class)).isFalse();
	}

	@Test
	void 프로젝트를_지우면_이미지와_기술_태그도_지워진다() {
		Long id = jdbc.queryForObject("SELECT id FROM project WHERE slug = 'akin-portfolio'", Long.class);
		jdbc.update("INSERT INTO project_image (project_id, url, alt, sort_order, created_at, updated_at) VALUES (?, 'https://x/1.webp', '메인', 1, "
				+ NOW + ")", id);

		jdbc.update("DELETE FROM project WHERE id = ?", id);

		assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM project_image WHERE project_id = ?", Integer.class, id)).isZero();
		assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM project_stack WHERE project_id = ?", Integer.class, id)).isZero();
	}
}
