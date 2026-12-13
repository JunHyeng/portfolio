package com.akin.portfolio.domain.career;

import com.akin.portfolio.global.common.BaseTimeEntity;
import com.akin.portfolio.global.common.Sortable;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/** 경력 (테이블 career, 3-5) — About 타임라인에 순서대로 나온다 */
@Entity
@Table(name = "career")
public class Career extends BaseTimeEntity implements Sortable {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(nullable = false, length = 100)
	private String company;

	@Column(nullable = false, length = 100)
	private String role;

	@Column(nullable = false, length = 50)
	private String period;

	@Column(nullable = false, columnDefinition = "TEXT")
	private String description;

	@Column(name = "sort_order", nullable = false)
	private int sortOrder;

	protected Career() {
		// JPA용
	}

	public Career(CareerContent content, int sortOrder) {
		this.sortOrder = sortOrder;
		update(content);
	}

	public void update(CareerContent content) {
		this.company = content.company();
		this.role = content.role();
		this.period = content.period();
		this.description = content.description();
	}

	@Override
	public void changeSortOrder(int sortOrder) {
		this.sortOrder = sortOrder;
	}

	@Override
	public Long getId() {
		return id;
	}

	public String getCompany() {
		return company;
	}

	public String getRole() {
		return role;
	}

	public String getPeriod() {
		return period;
	}

	public String getDescription() {
		return description;
	}

	@Override
	public int getSortOrder() {
		return sortOrder;
	}
}
