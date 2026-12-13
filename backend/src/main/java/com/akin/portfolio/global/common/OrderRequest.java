package com.akin.portfolio.global.common;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import java.util.List;

/**
 * 순서 변경 요청(PUT .../order) 본문 — {@code { "ids": [3, 1, 2] }} (드래그 결과 순서대로 전체 id).
 * 경력·자격증·기술·링크가 같이 쓴다. 전체와 같은지는 {@link SortOrders#reorder}가 검사한다.
 */
public record OrderRequest(
		@NotEmpty(message = "순서대로 정렬한 id 목록(ids)을 보내 주세요.")
		List<@NotNull(message = "id가 비어 있습니다.") Long> ids) {
}
