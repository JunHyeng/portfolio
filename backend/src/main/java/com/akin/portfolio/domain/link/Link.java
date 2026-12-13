package com.akin.portfolio.domain.link;

import com.akin.portfolio.global.common.BaseTimeEntity;
import com.akin.portfolio.global.common.Sortable;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/** 외부 링크 (테이블 link, 3-5) — GitHub·블로그 등, 라벨 + 주소 + 순서 */
@Entity
@Table(name = "link")
public class Link extends BaseTimeEntity implements Sortable {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(nullable = false, length = 50)
	private String label;

	@Column(nullable = false, length = 500)
	private String url;

	@Column(name = "sort_order", nullable = false)
	private int sortOrder;

	protected Link() {
		// JPA용
	}

	public Link(LinkContent content, int sortOrder) {
		this.sortOrder = sortOrder;
		update(content);
	}

	public void update(LinkContent content) {
		this.label = content.label();
		this.url = content.url();
	}

	@Override
	public void changeSortOrder(int sortOrder) {
		this.sortOrder = sortOrder;
	}

	@Override
	public Long getId() {
		return id;
	}

	public String getLabel() {
		return label;
	}

	public String getUrl() {
		return url;
	}

	@Override
	public int getSortOrder() {
		return sortOrder;
	}
}
