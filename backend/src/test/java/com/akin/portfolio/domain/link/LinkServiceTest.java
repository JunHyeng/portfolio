package com.akin.portfolio.domain.link;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.akin.portfolio.domain.link.dto.LinkResponse;
import com.akin.portfolio.global.config.JpaAuditingConfig;
import com.akin.portfolio.global.error.BusinessException;
import com.akin.portfolio.global.error.ErrorCode;
import java.util.List;
import org.assertj.core.api.ThrowableAssert.ThrowingCallable;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.boot.jdbc.test.autoconfigure.AutoConfigureTestDatabase;
import org.springframework.context.annotation.Import;

/** T10-3 — LinkService. dev DB(샘플 링크 1개: GitHub), 테스트마다 되돌린다 */
@DataJpaTest
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
@Import({LinkService.class, JpaAuditingConfig.class})
class LinkServiceTest {

	@Autowired
	private LinkService service;

	private static final LinkContent BLOG = new LinkContent("Blog", "https://blog.example.com");

	private List<Long> ids() {
		return service.findAll().stream().map(LinkResponse::id).toList();
	}

	private static void assertError(ThrowingCallable call, ErrorCode code) {
		assertThatThrownBy(call).isInstanceOf(BusinessException.class)
				.extracting(e -> ((BusinessException) e).getErrorCode()).isEqualTo(code);
	}

	@Test
	void 목록은_샘플_GitHub_하나() {
		assertThat(service.findAll()).singleElement()
				.extracting(LinkResponse::label, LinkResponse::url, LinkResponse::sortOrder)
				.containsExactly("GitHub", "https://github.com/JunHyeng", 1);
	}

	@Test
	void 생성은_맨_뒤_수정은_순서_그대로() {
		LinkResponse created = service.create(BLOG);
		assertThat(created.sortOrder()).isEqualTo(2);

		LinkResponse updated = service.update(created.id(), new LinkContent("Velog", "https://velog.io/@x"));
		assertThat(updated.label()).isEqualTo("Velog");
		assertThat(updated.sortOrder()).isEqualTo(2);
	}

	@Test
	void 순서_변경과_삭제_뒤_다시_매김() {
		Long blog = service.create(BLOG).id();
		Long github = ids().getFirst();

		service.reorder(List.of(blog, github));
		assertThat(ids()).containsExactly(blog, github);

		service.delete(blog);
		assertThat(service.findAll()).singleElement().extracting(LinkResponse::sortOrder).isEqualTo(1);
	}

	@Test
	void 링크가_하나도_없으면_새_링크는_순서_1() {
		service.delete(ids().getFirst());

		assertThat(service.create(BLOG).sortOrder()).isEqualTo(1);
	}

	@Test
	void 없는_id와_잘못된_순서_목록() {
		assertError(() -> service.update(999_999L, BLOG), ErrorCode.LINK_NOT_FOUND);
		assertError(() -> service.delete(999_999L), ErrorCode.LINK_NOT_FOUND);
		assertError(() -> service.reorder(List.of(999_999L)), ErrorCode.INVALID_INPUT);
	}
}
