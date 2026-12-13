package com.akin.portfolio.global.common;

/**
 * 관리자 화면에서 드래그로 순서를 바꾸는 Entity (경력·자격증·기술·링크).
 * sort_order는 1부터 빈칸 없이 — 순서 계산은 {@link SortOrders}가 한다.
 */
public interface Sortable {

	Long getId();

	int getSortOrder();

	void changeSortOrder(int sortOrder);
}
