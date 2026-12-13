package com.akin.portfolio.domain.project;

import com.akin.portfolio.global.common.BaseTimeEntity;
import jakarta.persistence.CascadeType;
import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.OrderColumn;
import jakarta.persistence.Table;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

/**
 * 프로젝트 (테이블 project, 3-5). published=false면 사이트에 안 나온다.
 * setter 없이 의미 있는 메서드로만 바꾼다: update(전체 수정), changeVisibility(공개 토글), changeSortOrder(순서).
 */
@Entity
@Table(name = "project")
public class Project extends BaseTimeEntity {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(nullable = false, unique = true, length = 100)
	private String slug;

	@Column(nullable = false, length = 100)
	private String title;

	@Column(nullable = false, length = 300)
	private String summary;

	@Column(nullable = false, length = 50)
	private String period;

	@Column(nullable = false, length = 100)
	private String team;

	@Column(nullable = false, length = 200)
	private String role;

	@Column(name = "cover_url", length = 500)
	private String coverUrl;

	/* 아래 4개는 마크다운 긴 글 (TEXT) */
	@Column(nullable = false, columnDefinition = "TEXT")
	private String problem;

	@Column(nullable = false, columnDefinition = "TEXT")
	private String contributions;

	@Column(nullable = false, columnDefinition = "TEXT")
	private String troubleshooting;

	@Column(nullable = false, columnDefinition = "TEXT")
	private String results;

	@Column(name = "github_url", length = 500)
	private String githubUrl;

	@Column(name = "demo_url", length = 500)
	private String demoUrl;

	@Column(nullable = false)
	private boolean published;

	@Column(name = "sort_order", nullable = false)
	private int sortOrder;

	/** 기술 태그 — 값 목록 테이블 project_stack, 순서는 sort_order(0부터)로 Hibernate가 관리 */
	@ElementCollection
	@CollectionTable(name = "project_stack", joinColumns = @JoinColumn(name = "project_id"))
	@OrderColumn(name = "sort_order")
	@Column(name = "name", nullable = false, length = 50)
	private List<String> stack = new ArrayList<>();

	/** 이미지 — 프로젝트와 같이 저장·삭제되고, 목록에서 빠진 이미지는 DB에서도 지워진다 */
	@OneToMany(mappedBy = "project", cascade = CascadeType.ALL, orphanRemoval = true)
	@OrderBy("sortOrder ASC")
	private List<ProjectImage> images = new ArrayList<>();

	protected Project() {
		// JPA용
	}

	/** 새 프로젝트는 비공개로 시작한다 (관리자가 확인 후 공개) */
	public Project(ProjectContent content, int sortOrder) {
		this.published = false;
		this.sortOrder = sortOrder;
		update(content);
	}

	/** 전체 수정 (PUT) — 기술 태그·이미지도 넘어온 목록으로 통째로 바꾼다 */
	public void update(ProjectContent content) {
		this.slug = content.slug();
		this.title = content.title();
		this.summary = content.summary();
		this.period = content.period();
		this.team = content.team();
		this.role = content.role();
		this.coverUrl = content.coverUrl();
		this.problem = content.problem();
		this.contributions = content.contributions();
		this.troubleshooting = content.troubleshooting();
		this.results = content.results();
		this.githubUrl = content.githubUrl();
		this.demoUrl = content.demoUrl();
		replaceStack(content.stack());
		replaceImages(content.images());
	}

	public void changeVisibility(boolean published) {
		this.published = published;
	}

	public void changeSortOrder(int sortOrder) {
		this.sortOrder = sortOrder;
	}

	private void replaceStack(List<String> newStack) {
		this.stack.clear();
		this.stack.addAll(newStack);
	}

	private void replaceImages(List<ProjectContent.Image> newImages) {
		this.images.clear();
		for (int i = 0; i < newImages.size(); i++) {
			ProjectContent.Image image = newImages.get(i);
			this.images.add(new ProjectImage(this, image.url(), image.alt(), i + 1));
		}
	}

	public Long getId() {
		return id;
	}

	public String getSlug() {
		return slug;
	}

	public String getTitle() {
		return title;
	}

	public String getSummary() {
		return summary;
	}

	public String getPeriod() {
		return period;
	}

	public String getTeam() {
		return team;
	}

	public String getRole() {
		return role;
	}

	public String getCoverUrl() {
		return coverUrl;
	}

	public String getProblem() {
		return problem;
	}

	public String getContributions() {
		return contributions;
	}

	public String getTroubleshooting() {
		return troubleshooting;
	}

	public String getResults() {
		return results;
	}

	public String getGithubUrl() {
		return githubUrl;
	}

	public String getDemoUrl() {
		return demoUrl;
	}

	public boolean isPublished() {
		return published;
	}

	public int getSortOrder() {
		return sortOrder;
	}

	/** 읽기 전용 목록 — 바꿀 땐 update() */
	public List<String> getStack() {
		return Collections.unmodifiableList(stack);
	}

	/** 읽기 전용 목록 — 바꿀 땐 update() */
	public List<ProjectImage> getImages() {
		return Collections.unmodifiableList(images);
	}
}
