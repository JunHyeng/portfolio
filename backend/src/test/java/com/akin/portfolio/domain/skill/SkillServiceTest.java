package com.akin.portfolio.domain.skill;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.akin.portfolio.domain.skill.dto.SkillResponse;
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

/** T10-3 — SkillService. dev DB(샘플 기술 13개: 실무 4 · 프로젝트 5 · 학습 중 4), 테스트마다 되돌린다 */
@DataJpaTest
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
@Import({SkillService.class, JpaAuditingConfig.class})
class SkillServiceTest {

	@Autowired
	private SkillService service;

	@Autowired
	private JdbcTemplate jdbc;

	private static final SkillContent NEW = new SkillContent("Redis", SkillLevel.LEARNING);

	private List<Long> ids() {
		return service.findAll().stream().map(SkillResponse::id).toList();
	}

	private static void assertError(ThrowingCallable call, ErrorCode code) {
		assertThatThrownBy(call).isInstanceOf(BusinessException.class)
				.extracting(e -> ((BusinessException) e).getErrorCode()).isEqualTo(code);
	}

	@Test
	void 목록은_수준이_섞인_채_순서대로() {
		List<SkillResponse> list = service.findAll();

		assertThat(list).hasSize(13);
		assertThat(list.getFirst()).extracting(SkillResponse::name, SkillResponse::level)
				.containsExactly("HTML", SkillLevel.WORK);
		assertThat(list.getLast().level()).isEqualTo(SkillLevel.LEARNING);
	}

	@Test
	void 생성하면_수준이_글자로_저장되고_맨_뒤에_붙는다() {
		SkillResponse created = service.create(NEW);

		assertThat(created.sortOrder()).isEqualTo(14);
		assertThat(jdbc.queryForObject("SELECT level FROM skill WHERE id = ?", String.class, created.id()))
				.isEqualTo("LEARNING");
	}

	@Test
	void 수정하면_수준을_올릴_수_있고_순서는_그대로() {
		Long last = ids().getLast();

		SkillResponse updated = service.update(last, new SkillContent("Docker", SkillLevel.PROJECT));

		assertThat(updated.level()).isEqualTo(SkillLevel.PROJECT);
		assertThat(updated.sortOrder()).isEqualTo(13);
	}

	@Test
	void 삭제_뒤_순서_다시_매김과_순서_변경() {
		service.delete(ids().get(5));
		assertThat(service.findAll()).extracting(SkillResponse::sortOrder)
				.containsExactly(1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12);

		List<Long> reversed = new ArrayList<>(ids());
		Collections.reverse(reversed);
		service.reorder(reversed);
		assertThat(ids()).containsExactlyElementsOf(reversed);
	}

	@Test
	void 없는_id와_잘못된_순서_목록() {
		assertError(() -> service.update(999_999L, NEW), ErrorCode.SKILL_NOT_FOUND);
		assertError(() -> service.delete(999_999L), ErrorCode.SKILL_NOT_FOUND);
		assertError(() -> service.reorder(ids().subList(0, 12)), ErrorCode.INVALID_INPUT);
	}
}
