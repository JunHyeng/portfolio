package com.akin.portfolio.domain.project;

import com.akin.portfolio.global.common.BaseTimeEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

/**
 * 프로젝트 이미지 (테이블 project_image, 3-5). 첫 장(sort_order 1) = 메인 휠 카드.
 * 혼자 만들거나 고치지 않고, Project.update()가 목록을 통째로 바꿀 때만 생긴다.
 */
@Entity
@Table(name = "project_image")
public class ProjectImage extends BaseTimeEntity {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "project_id", nullable = false)
	private Project project;

	@Column(nullable = false, length = 500)
	private String url;

	@Column(nullable = false, length = 200)
	private String alt;

	/** 1부터 */
	@Column(name = "sort_order", nullable = false)
	private int sortOrder;

	protected ProjectImage() {
		// JPA용
	}

	ProjectImage(Project project, String url, String alt, int sortOrder) {
		this.project = project;
		this.url = url;
		this.alt = alt;
		this.sortOrder = sortOrder;
	}

	public Long getId() {
		return id;
	}

	public Project getProject() {
		return project;
	}

	public String getUrl() {
		return url;
	}

	public String getAlt() {
		return alt;
	}

	public int getSortOrder() {
		return sortOrder;
	}
}
