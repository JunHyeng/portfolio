package com.akin.portfolio.domain.project;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.akin.portfolio.domain.project.dto.ProjectResponse;
import com.akin.portfolio.domain.project.dto.ProjectSummaryResponse;
import com.akin.portfolio.global.config.JpaAuditingConfig;
import com.akin.portfolio.global.error.BusinessException;
import com.akin.portfolio.global.error.ErrorCode;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import org.assertj.core.api.ThrowableAssert.ThrowingCallable;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.boot.jdbc.test.autoconfigure.AutoConfigureTestDatabase;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.JdbcTemplate;

/**
 * T9-2 — ProjectService. 가짜 저장소(mock) 대신 dev DB(H2 + Flyway 샘플 8개: 공개 7 + 비공개 1)로
 * slug 중복·순서·삭제 규칙을 실제 쿼리와 함께 확인한다. 각 테스트는 끝나면 되돌려진다.
 */
@DataJpaTest
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
@Import({ProjectService.class, JpaAuditingConfig.class})
class ProjectServiceTest {

	private static final Long NO_SUCH_ID = 999_999L;

	@Autowired
	private ProjectService service;

	@Autowired
	private JdbcTemplate jdbc;

	private static ProjectContent content(String slug) {
		return new ProjectContent(slug, "제목 " + slug, "요약", "2027.01 – 2027.02", "개인", "백엔드", null,
				"문제", "- 기여", "### 문제\n내용", "결과", null, null,
				List.of("Java", "Spring Boot"),
				List.of(new ProjectContent.Image("https://img/1.webp", "메인 화면")));
	}

	private List<Long> idsInOrder() {
		return service.findAll().stream().map(ProjectSummaryResponse::id).toList();
	}

	private Long idOf(String slug) {
		return service.findAll().stream().filter(p -> p.slug().equals(slug)).findFirst().orElseThrow().id();
	}

	private static void assertError(ThrowingCallable call, ErrorCode code) {
		assertThatThrownBy(call)
				.isInstanceOf(BusinessException.class)
				.extracting(e -> ((BusinessException) e).getErrorCode())
				.isEqualTo(code);
	}

	// ── 목록 · 상세 ──

	@Test
	void 목록은_비공개까지_순서대로() {
		List<ProjectSummaryResponse> list = service.findAll();

		assertThat(list).extracting(ProjectSummaryResponse::sortOrder).containsExactly(1, 2, 3, 4, 5, 6, 7, 8);
		assertThat(list.getLast().slug()).isEqualTo("draft-project");
		assertThat(list.getLast().published()).isFalse();
		// 표에 보일 기술 태그는 트랜잭션 밖에서도 읽힌다 (DTO로 미리 복사)
		assertThat(list.getFirst().stack()).containsExactly("React", "TypeScript", "GSAP", "Spring Boot", "JPA",
				"PostgreSQL");
		assertThat(list.getLast().stack()).containsExactly("Java", "Spring Boot");
	}

	@Test
	void 상세는_태그까지_모든_값을_준다() {
		ProjectResponse found = service.findById(idOf("akin-portfolio"));

		assertThat(found.title()).isEqualTo("Akin Portfolio");
		assertThat(found.stack()).containsExactly("React", "TypeScript", "GSAP", "Spring Boot", "JPA", "PostgreSQL");
		assertThat(found.images()).isEmpty();
		assertThat(found.published()).isTrue();
	}

	@Test
	void 없는_프로젝트_상세는_PROJECT_NOT_FOUND() {
		assertError(() -> service.findById(NO_SUCH_ID), ErrorCode.PROJECT_NOT_FOUND);
	}

	// ── 생성 ──

	@Test
	void 생성하면_비공개로_맨_뒤에_붙는다() {
		ProjectResponse created = service.create(content("new-one"));

		assertThat(created.id()).isNotNull();
		assertThat(created.published()).isFalse();
		assertThat(created.sortOrder()).isEqualTo(9);
		assertThat(created.stack()).containsExactly("Java", "Spring Boot");
		assertThat(created.images()).containsExactly(new ProjectResponse.ImageResponse("https://img/1.webp", "메인 화면"));
		assertThat(created.createdAt()).isNotNull();
		assertThat(idsInOrder().getLast()).isEqualTo(created.id());
	}

	@Test
	void 프로젝트가_하나도_없으면_순서_1로_생성된다() {
		idsInOrder().forEach(service::delete);

		assertThat(service.create(content("first")).sortOrder()).isEqualTo(1);
	}

	@Test
	void 이미_있는_slug로_생성하면_SLUG_DUPLICATED_하고_저장하지_않는다() {
		assertThatThrownBy(() -> service.create(content("akin-portfolio")))
				.isInstanceOf(BusinessException.class)
				.hasMessageContaining("akin-portfolio")
				.extracting(e -> ((BusinessException) e).getErrorCode())
				.isEqualTo(ErrorCode.SLUG_DUPLICATED);
		assertThat(service.findAll()).hasSize(8);
	}

	// ── 전체 수정 ──

	@Test
	void 전체_수정은_값을_바꾸고_공개_여부와_순서는_그대로_둔다() {
		Long id = idOf("akin-portfolio");
		ProjectResponse before = service.findById(id);

		ProjectResponse updated = service.update(id, content("akin-portfolio"));

		assertThat(updated.title()).isEqualTo("제목 akin-portfolio");
		assertThat(updated.stack()).containsExactly("Java", "Spring Boot");
		assertThat(updated.images()).hasSize(1);
		assertThat(updated.published()).isTrue();
		assertThat(updated.sortOrder()).isEqualTo(1);
		assertThat(updated.updatedAt()).isAfter(before.updatedAt());
	}

	@Test
	void 수정할_때_slug를_새_값으로_바꿀_수_있다() {
		Long id = idOf("second-project");

		assertThat(service.update(id, content("renamed")).slug()).isEqualTo("renamed");
	}

	@Test
	void 다른_프로젝트의_slug로_수정하면_SLUG_DUPLICATED() {
		assertError(() -> service.update(idOf("second-project"), content("akin-portfolio")), ErrorCode.SLUG_DUPLICATED);
	}

	@Test
	void 없는_프로젝트_수정은_PROJECT_NOT_FOUND() {
		assertError(() -> service.update(NO_SUCH_ID, content("x")), ErrorCode.PROJECT_NOT_FOUND);
	}

	// ── 공개 토글 ──

	@Test
	void 공개_여부를_바꾼다() {
		Long id = idOf("draft-project");

		assertThat(service.changeVisibility(id, true).published()).isTrue();
		assertThat(service.changeVisibility(id, false).published()).isFalse();
		assertThat(service.findById(id).published()).isFalse();
	}

	@Test
	void 없는_프로젝트_공개_토글은_PROJECT_NOT_FOUND() {
		assertError(() -> service.changeVisibility(NO_SUCH_ID, true), ErrorCode.PROJECT_NOT_FOUND);
	}

	// ── 순서 변경 ──

	@Test
	void 받은_id_순서대로_1부터_순서를_매긴다() {
		List<Long> reversed = new ArrayList<>(idsInOrder());
		Collections.reverse(reversed);

		List<ProjectSummaryResponse> result = service.reorder(reversed);

		assertThat(result).extracting(ProjectSummaryResponse::id).containsExactlyElementsOf(reversed);
		assertThat(result).extracting(ProjectSummaryResponse::sortOrder).containsExactly(1, 2, 3, 4, 5, 6, 7, 8);
		assertThat(idsInOrder()).containsExactlyElementsOf(reversed);
	}

	@Test
	void 순서_목록이_전체와_다르면_INVALID_INPUT_하고_아무것도_바꾸지_않는다() {
		List<Long> ids = idsInOrder();
		List<Long> missingOne = ids.subList(0, 7);
		List<Long> duplicated = new ArrayList<>(missingOne);
		duplicated.add(ids.getFirst());
		List<Long> unknownId = new ArrayList<>(missingOne);
		unknownId.add(NO_SUCH_ID);

		assertError(() -> service.reorder(missingOne), ErrorCode.INVALID_INPUT);
		assertError(() -> service.reorder(duplicated), ErrorCode.INVALID_INPUT);
		assertError(() -> service.reorder(unknownId), ErrorCode.INVALID_INPUT);
		assertError(() -> service.reorder(null), ErrorCode.INVALID_INPUT);
		assertThat(idsInOrder()).containsExactlyElementsOf(ids);
	}

	// ── 삭제 ──

	@Test
	void 삭제하면_이미지까지_지워지고_남은_순서가_1부터_다시_매겨진다() {
		Long created = service.create(content("new-one")).id();
		Long third = idOf("third-project");

		service.delete(third);
		service.delete(created);

		List<ProjectSummaryResponse> list = service.findAll();
		assertThat(list).extracting(ProjectSummaryResponse::slug).doesNotContain("third-project", "new-one");
		assertThat(list).extracting(ProjectSummaryResponse::sortOrder).containsExactly(1, 2, 3, 4, 5, 6, 7);
		assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM project_image WHERE project_id = ?", Integer.class, created))
				.isZero();
	}

	@Test
	void 없는_프로젝트_삭제는_PROJECT_NOT_FOUND() {
		assertError(() -> service.delete(NO_SUCH_ID), ErrorCode.PROJECT_NOT_FOUND);
	}
}
