package com.akin.portfolio.domain.certificate;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.akin.portfolio.domain.certificate.dto.CertificateResponse;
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

/** T10-2 — CertificateService. dev DB(샘플 학력 1 + 자격증 4)로 확인, 테스트마다 되돌린다 */
@DataJpaTest
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
@Import({CertificateService.class, JpaAuditingConfig.class})
class CertificateServiceTest {

	@Autowired
	private CertificateService service;

	@Autowired
	private JdbcTemplate jdbc;

	private static final CertificateContent NEW = new CertificateContent("SQLD", CertificateType.CERTIFICATE, "2027");

	private List<Long> ids() {
		return service.findAll().stream().map(CertificateResponse::id).toList();
	}

	private static void assertError(ThrowingCallable call, ErrorCode code) {
		assertThatThrownBy(call).isInstanceOf(BusinessException.class)
				.extracting(e -> ((BusinessException) e).getErrorCode()).isEqualTo(code);
	}

	@Test
	void 목록은_종류가_섞인_채_순서대로() {
		List<CertificateResponse> list = service.findAll();

		assertThat(list).hasSize(5);
		assertThat(list.getFirst().type()).isEqualTo(CertificateType.EDUCATION);
		assertThat(list.get(1).type()).isEqualTo(CertificateType.CERTIFICATE);
		assertThat(list.get(1).acquiredAt()).isEmpty();
	}

	@Test
	void 생성하면_종류가_글자로_저장되고_맨_뒤에_붙는다() {
		CertificateResponse created = service.create(NEW);

		assertThat(created.sortOrder()).isEqualTo(6);
		assertThat(jdbc.queryForObject("SELECT type FROM certificate WHERE id = ?", String.class, created.id()))
				.isEqualTo("CERTIFICATE");
	}

	@Test
	void 수정하면_종류도_바꿀_수_있고_순서는_그대로() {
		Long first = ids().getFirst();

		CertificateResponse updated = service.update(first, NEW);

		assertThat(updated.name()).isEqualTo("SQLD");
		assertThat(updated.type()).isEqualTo(CertificateType.CERTIFICATE);
		assertThat(updated.sortOrder()).isEqualTo(1);
	}

	@Test
	void 삭제_뒤_순서_다시_매김과_순서_변경() {
		service.delete(ids().getFirst());
		assertThat(service.findAll()).extracting(CertificateResponse::sortOrder).containsExactly(1, 2, 3, 4);

		List<Long> reversed = new ArrayList<>(ids());
		Collections.reverse(reversed);
		service.reorder(reversed);
		assertThat(ids()).containsExactlyElementsOf(reversed);
	}

	@Test
	void 없는_id와_잘못된_순서_목록() {
		assertError(() -> service.update(999_999L, NEW), ErrorCode.CERTIFICATE_NOT_FOUND);
		assertError(() -> service.delete(999_999L), ErrorCode.CERTIFICATE_NOT_FOUND);
		assertError(() -> service.reorder(List.of(999_999L)), ErrorCode.INVALID_INPUT);
	}
}
