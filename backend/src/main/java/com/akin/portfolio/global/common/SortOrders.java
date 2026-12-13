package com.akin.portfolio.global.common;

import com.akin.portfolio.global.error.BusinessException;
import com.akin.portfolio.global.error.ErrorCode;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

/**
 * 순서 값(sort_order) 계산 — 경력·자격증·기술·링크 서비스가 같이 쓴다.
 * 규칙은 프로젝트(ProjectService)와 같다: 순서 변경은 전체 id를 빠짐없이 한 번씩, 삭제 뒤엔 1부터 다시 (9-2).
 */
public final class SortOrders {

	private static final String NOT_SAME_SET_MESSAGE =
			"순서 목록에 모든 항목이 한 번씩 있어야 합니다. 목록을 새로 불러온 뒤 다시 시도해 주세요.";

	private SortOrders() {
	}

	/**
	 * ids의 순서대로 1, 2, 3 ... 을 매기고, 그 순서의 목록을 돌려준다.
	 * ids가 전체 항목과 다르면(빠짐·중복·없는 id) 아무것도 바꾸지 않고 400 INVALID_INPUT.
	 */
	public static <T extends Sortable> List<T> reorder(List<T> all, List<Long> ids) {
		if (!isSameSet(all, ids)) {
			throw new BusinessException(ErrorCode.INVALID_INPUT, NOT_SAME_SET_MESSAGE);
		}
		Map<Long, T> byId = all.stream().collect(Collectors.toMap(Sortable::getId, Function.identity()));
		List<T> ordered = ids.stream().map(byId::get).toList();
		renumber(ordered);
		return ordered;
	}

	/** 지금 순서 그대로 1부터 빈칸 없이 다시 매긴다 (삭제 뒤) */
	public static void renumber(List<? extends Sortable> inOrder) {
		for (int i = 0; i < inOrder.size(); i++) {
			inOrder.get(i).changeSortOrder(i + 1);
		}
	}

	private static boolean isSameSet(List<? extends Sortable> all, List<Long> ids) {
		if (ids == null || ids.size() != all.size()) {
			return false;
		}
		var unique = new HashSet<>(ids);
		return unique.size() == ids.size() && all.stream().map(Sortable::getId).allMatch(unique::contains);
	}
}
