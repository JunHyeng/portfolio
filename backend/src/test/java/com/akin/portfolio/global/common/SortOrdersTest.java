package com.akin.portfolio.global.common;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.akin.portfolio.global.error.BusinessException;
import com.akin.portfolio.global.error.ErrorCode;
import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.Test;

/** 순서 계산 공용 규칙 — DB 없이 가짜 항목으로 확인 */
class SortOrdersTest {

	/** 테스트용 항목 */
	private static final class Item implements Sortable {
		private final Long id;
		private int sortOrder;

		Item(long id, int sortOrder) {
			this.id = id;
			this.sortOrder = sortOrder;
		}

		@Override
		public Long getId() {
			return id;
		}

		@Override
		public int getSortOrder() {
			return sortOrder;
		}

		@Override
		public void changeSortOrder(int sortOrder) {
			this.sortOrder = sortOrder;
		}
	}

	private static List<Item> items() {
		return List.of(new Item(10, 1), new Item(20, 2), new Item(30, 3));
	}

	@Test
	void 받은_id_순서대로_1부터_매기고_그_순서로_돌려준다() {
		List<Item> all = items();

		List<Item> ordered = SortOrders.reorder(all, List.of(30L, 10L, 20L));

		assertThat(ordered).extracting(Item::getId).containsExactly(30L, 10L, 20L);
		assertThat(ordered).extracting(Item::getSortOrder).containsExactly(1, 2, 3);
	}

	@Test
	void 전체와_다르면_INVALID_INPUT_하고_아무것도_바꾸지_않는다() {
		List<Item> all = items();
		List<List<Long>> bad = new ArrayList<>();
		bad.add(List.of(30L, 10L)); // 빠짐
		bad.add(List.of(30L, 10L, 10L)); // 중복
		bad.add(List.of(30L, 10L, 99L)); // 없는 id
		bad.add(List.of(30L, 10L, 20L, 40L)); // 더 많음
		bad.add(null);

		for (List<Long> ids : bad) {
			assertThatThrownBy(() -> SortOrders.reorder(all, ids))
					.isInstanceOf(BusinessException.class)
					.extracting(e -> ((BusinessException) e).getErrorCode())
					.isEqualTo(ErrorCode.INVALID_INPUT);
		}
		assertThat(all).extracting(Item::getSortOrder).containsExactly(1, 2, 3);
	}

	@Test
	void 빈칸이_있는_순서를_1부터_다시_매긴다() {
		List<Item> gapped = List.of(new Item(10, 1), new Item(30, 3), new Item(50, 7));

		SortOrders.renumber(gapped);

		assertThat(gapped).extracting(Item::getSortOrder).containsExactly(1, 2, 3);
	}

	@Test
	void 비어_있으면_순서_변경은_빈_목록만_받는다() {
		assertThat(SortOrders.reorder(List.<Item>of(), List.of())).isEmpty();
	}
}
