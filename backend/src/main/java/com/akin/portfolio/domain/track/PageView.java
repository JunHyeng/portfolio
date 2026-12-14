package com.akin.portfolio.domain.track;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.LocalDateTime;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

/**
 * 방문 기록 1건 (테이블 page_view, 3-5 "방문 기록") — 페이지를 볼 때마다 1행, 고치지 않는다.
 * 기록 전용이라 BaseTimeEntity(created_at·updated_at)를 쓰지 않는다 — viewed_at이 그 역할.
 * IP·User-Agent 원본은 없고 visitorHash만 있다.
 */
@Entity
@Table(name = "page_view")
public class PageView {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "viewed_at", nullable = false)
	private LocalDateTime viewedAt;

	@Column(nullable = false, length = 200)
	private String path;

	@Column(name = "project_slug", length = 100)
	private String projectSlug;

	@Column(name = "referrer_host", length = 200)
	private String referrerHost;

	@Column(name = "ref_tag", length = 50)
	private String refTag;

	@Enumerated(EnumType.STRING)
	@JdbcTypeCode(SqlTypes.VARCHAR)
	@Column(nullable = false, length = 10)
	private Device device;

	@Column(nullable = false)
	private boolean entry;

	@JdbcTypeCode(SqlTypes.CHAR)
	@Column(name = "visitor_hash", nullable = false, length = 64)
	private String visitorHash;

	protected PageView() {
		// JPA용
	}

	public PageView(LocalDateTime viewedAt, String path, String projectSlug, String referrerHost, String refTag,
			Device device, boolean entry, String visitorHash) {
		this.viewedAt = viewedAt;
		this.path = path;
		this.projectSlug = projectSlug;
		this.referrerHost = referrerHost;
		this.refTag = refTag;
		this.device = device;
		this.entry = entry;
		this.visitorHash = visitorHash;
	}

	public Long getId() {
		return id;
	}

	public LocalDateTime getViewedAt() {
		return viewedAt;
	}

	public String getPath() {
		return path;
	}

	public String getProjectSlug() {
		return projectSlug;
	}

	public String getReferrerHost() {
		return referrerHost;
	}

	public String getRefTag() {
		return refTag;
	}

	public Device getDevice() {
		return device;
	}

	public boolean isEntry() {
		return entry;
	}

	public String getVisitorHash() {
		return visitorHash;
	}
}
