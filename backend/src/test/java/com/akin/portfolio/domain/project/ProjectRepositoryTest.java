package com.akin.portfolio.domain.project;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.tuple;

import com.akin.portfolio.global.config.JpaAuditingConfig;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.boot.jdbc.test.autoconfigure.AutoConfigureTestDatabase;
import org.springframework.boot.jpa.test.autoconfigure.TestEntityManager;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.JdbcTemplate;

/**
 * T9-1 — Project·ProjectImage Entity와 Repository.
 * 테스트용 DB로 바꾸지 않고 dev 설정(H2 PostgreSQL 모드 + Flyway V1 + 샘플 데이터 8개)을 그대로 쓴다.
 * 각 테스트는 끝나면 되돌려진다(@DataJpaTest 기본).
 */
@DataJpaTest
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
@Import(JpaAuditingConfig.class)
class ProjectRepositoryTest {

	@Autowired
	private ProjectRepository repository;

	@Autowired
	private TestEntityManager em;

	@Autowired
	private JdbcTemplate jdbc;

	private static ProjectContent content(String slug, List<String> stack, List<ProjectContent.Image> images) {
		return new ProjectContent(slug, "제목 " + slug, "요약", "2027.01 – 2027.02", "개인", "백엔드", null,
				"문제", "- 기여 1\n- 기여 2", "### 문제\n내용", "결과", "https://github.com/JunHyeng/x", null,
				stack, images);
	}

	/** 저장 → DB에 반영 → 1차 캐시 비우기 → 다시 읽기 (DB에서 진짜로 읽은 값으로 확인) */
	private Project saveAndReload(Project project) {
		Project saved = repository.saveAndFlush(project);
		em.clear();
		return repository.findById(saved.getId()).orElseThrow();
	}

	@Test
	void 저장하면_모든_값과_태그_이미지_순서가_그대로_읽힌다() {
		Project found = saveAndReload(new Project(content("new-one",
				List.of("Java", "Spring Boot", "JPA"),
				List.of(new ProjectContent.Image("https://img/1.webp", "메인 화면"),
						new ProjectContent.Image("https://img/2.webp", "관리자 화면"))), 9));

		assertThat(found.getSlug()).isEqualTo("new-one");
		assertThat(found.getContributions()).isEqualTo("- 기여 1\n- 기여 2");
		assertThat(found.getCoverUrl()).isNull();
		assertThat(found.getSortOrder()).isEqualTo(9);
		assertThat(found.getStack()).containsExactly("Java", "Spring Boot", "JPA");
		assertThat(found.getImages()).extracting(ProjectImage::getUrl, ProjectImage::getAlt, ProjectImage::getSortOrder)
				.containsExactly(
						tuple("https://img/1.webp", "메인 화면", 1),
						tuple("https://img/2.webp", "관리자 화면", 2));
		assertThat(found.getCreatedAt()).isNotNull();
		assertThat(found.getImages().getFirst().getCreatedAt()).isNotNull();
	}

	@Test
	void 새_프로젝트는_비공개로_시작한다() {
		Project found = saveAndReload(new Project(content("new-one", List.of(), List.of()), 9));

		assertThat(found.isPublished()).isFalse();
	}

	@Test
	void 전체_수정하면_태그와_이미지가_넘어온_목록으로_바뀌고_빠진_이미지는_DB에서_지워진다() {
		Project saved = saveAndReload(new Project(content("new-one", List.of("A", "B", "C"),
				List.of(new ProjectContent.Image("https://img/old1.webp", "옛 1"),
						new ProjectContent.Image("https://img/old2.webp", "옛 2"))), 9));

		saved.update(content("renamed", List.of("C", "A"),
				List.of(new ProjectContent.Image("https://img/new.webp", "새 1"))));
		Project found = saveAndReload(saved);

		assertThat(found.getSlug()).isEqualTo("renamed");
		assertThat(found.getStack()).containsExactly("C", "A");
		assertThat(found.getImages()).extracting(ProjectImage::getUrl).containsExactly("https://img/new.webp");
		assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM project_image WHERE project_id = ?", Integer.class, found.getId()))
				.isEqualTo(1);
	}

	@Test
	void 공개_토글과_순서_변경이_저장된다() {
		Project saved = saveAndReload(new Project(content("new-one", List.of(), List.of()), 9));

		saved.changeVisibility(true);
		saved.changeSortOrder(3);
		Project found = saveAndReload(saved);

		assertThat(found.isPublished()).isTrue();
		assertThat(found.getSortOrder()).isEqualTo(3);
	}

	@Test
	void 삭제하면_이미지와_태그도_같이_지워진다() {
		Project saved = saveAndReload(new Project(content("new-one", List.of("A"),
				List.of(new ProjectContent.Image("https://img/1.webp", "1"))), 9));
		Long id = saved.getId();

		repository.delete(saved);
		repository.flush();

		assertThat(repository.findById(id)).isEmpty();
		assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM project_image WHERE project_id = ?", Integer.class, id)).isZero();
		assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM project_stack WHERE project_id = ?", Integer.class, id)).isZero();
	}

	@Test
	void 관리자_목록은_비공개까지_순서대로_공개_목록은_공개만_순서대로() {
		assertThat(repository.findAllByOrderBySortOrderAsc()).extracting(Project::getSortOrder)
				.containsExactly(1, 2, 3, 4, 5, 6, 7, 8);
		assertThat(repository.findAllByPublishedTrueOrderBySortOrderAsc())
				.hasSize(7)
				.extracting(Project::getSlug).doesNotContain("draft-project").startsWith("akin-portfolio");
	}

	@Test
	void 샘플_데이터의_마크다운과_태그를_Entity로_읽는다() {
		Project found = repository.findAllByOrderBySortOrderAsc().getFirst();

		assertThat(found.getSlug()).isEqualTo("akin-portfolio");
		assertThat(found.getStack()).containsExactly("React", "TypeScript", "GSAP", "Spring Boot", "JPA", "PostgreSQL");
		assertThat(found.getTroubleshooting()).startsWith("### 문제\n어떤 오류가 났나");
	}

	@Test
	void slug_중복_검사는_고칠_때_자기_자신을_뺀다() {
		Long id = repository.findAllByOrderBySortOrderAsc().getFirst().getId();

		assertThat(repository.existsBySlug("akin-portfolio")).isTrue();
		assertThat(repository.existsBySlug("no-such-slug")).isFalse();
		assertThat(repository.existsBySlugAndIdNot("akin-portfolio", id)).isFalse();
		assertThat(repository.existsBySlugAndIdNot("second-project", id)).isTrue();
	}

	@Test
	void 가장_큰_순서_값을_구한다_없으면_0() {
		assertThat(repository.findMaxSortOrder()).isEqualTo(8);

		repository.deleteAll();
		repository.flush();

		assertThat(repository.findMaxSortOrder()).isZero();
	}
}
