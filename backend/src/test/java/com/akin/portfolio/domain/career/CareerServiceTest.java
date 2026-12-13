package com.akin.portfolio.domain.career;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.akin.portfolio.domain.career.dto.CareerResponse;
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

/** T10-2 — CareerService. dev DB(샘플 경력 5개)로 확인, 테스트마다 되돌린다 */
@DataJpaTest
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
@Import({CareerService.class, JpaAuditingConfig.class})
class CareerServiceTest {

	@Autowired
	private CareerService service;

	private static final CareerContent NEW = new CareerContent("새 회사", "백엔드 개발자", "2027.01 – 현재", "API 개발");

	private List<Long> ids() {
		return service.findAll().stream().map(CareerResponse::id).toList();
	}

	private static void assertError(ThrowingCallable call, ErrorCode code) {
		assertThatThrownBy(call).isInstanceOf(BusinessException.class)
				.extracting(e -> ((BusinessException) e).getErrorCode()).isEqualTo(code);
	}

	@Test
	void 목록은_샘플_5개를_순서대로() {
		List<CareerResponse> list = service.findAll();

		assertThat(list).extracting(CareerResponse::sortOrder).containsExactly(1, 2, 3, 4, 5);
		assertThat(list.getFirst().company()).isEqualTo("케이와이파트너스");
	}

	@Test
	void 생성하면_맨_뒤에_붙는다() {
		CareerResponse created = service.create(NEW);

		assertThat(created.id()).isNotNull();
		assertThat(created.sortOrder()).isEqualTo(6);
		assertThat(created.updatedAt()).isNotNull();
		assertThat(ids().getLast()).isEqualTo(created.id());
	}

	@Test
	void 수정하면_값만_바뀌고_순서는_그대로() {
		Long first = ids().getFirst();

		CareerResponse updated = service.update(first, NEW);

		assertThat(updated.company()).isEqualTo("새 회사");
		assertThat(updated.description()).isEqualTo("API 개발");
		assertThat(updated.sortOrder()).isEqualTo(1);
	}

	@Test
	void 삭제하면_남은_순서가_1부터_다시_매겨진다() {
		Long second = ids().get(1);

		service.delete(second);

		assertThat(ids()).doesNotContain(second).hasSize(4);
		assertThat(service.findAll()).extracting(CareerResponse::sortOrder).containsExactly(1, 2, 3, 4);
	}

	@Test
	void 순서를_바꾸고_DB에도_남는다() {
		List<Long> reversed = new ArrayList<>(ids());
		Collections.reverse(reversed);

		assertThat(service.reorder(reversed)).extracting(CareerResponse::id).containsExactlyElementsOf(reversed);
		assertThat(ids()).containsExactlyElementsOf(reversed);
	}

	@Test
	void 없는_id와_잘못된_순서_목록() {
		assertError(() -> service.update(999_999L, NEW), ErrorCode.CAREER_NOT_FOUND);
		assertError(() -> service.delete(999_999L), ErrorCode.CAREER_NOT_FOUND);
		assertError(() -> service.reorder(ids().subList(0, 2)), ErrorCode.INVALID_INPUT);
	}
}
