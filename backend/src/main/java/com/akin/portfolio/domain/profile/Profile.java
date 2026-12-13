package com.akin.portfolio.domain.profile;

import com.akin.portfolio.global.common.BaseTimeEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

/**
 * 내 정보 (테이블 profile, 3-5). 행은 1개만 있다 — V1__init.sql이 기본값으로 넣고, 관리자는 고치기만 한다.
 * 그래서 생성자는 JPA용만 두고, 바꿀 땐 update()만 쓴다.
 */
@Entity
@Table(name = "profile")
public class Profile extends BaseTimeEntity {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "name_ko", nullable = false, length = 50)
	private String nameKo;

	@Column(name = "name_en", nullable = false, length = 100)
	private String nameEn;

	@Column(nullable = false, length = 100)
	private String title;

	/** Hero 한 줄 문구 */
	@Column(nullable = false, length = 200)
	private String tagline;

	/** About 소개 문단 */
	@Column(nullable = false, columnDefinition = "TEXT")
	private String summary;

	@Column(nullable = false, length = 255)
	private String email;

	@Column(name = "photo_url", length = 500)
	private String photoUrl;

	@Column(name = "resume_url", length = 500)
	private String resumeUrl;

	protected Profile() {
		// JPA용 — 행은 Flyway(V1)가 만든다
	}

	public void update(ProfileContent content) {
		this.nameKo = content.nameKo();
		this.nameEn = content.nameEn();
		this.title = content.title();
		this.tagline = content.tagline();
		this.summary = content.summary();
		this.email = content.email();
		this.photoUrl = content.photoUrl();
		this.resumeUrl = content.resumeUrl();
	}

	public Long getId() {
		return id;
	}

	public String getNameKo() {
		return nameKo;
	}

	public String getNameEn() {
		return nameEn;
	}

	public String getTitle() {
		return title;
	}

	public String getTagline() {
		return tagline;
	}

	public String getSummary() {
		return summary;
	}

	public String getEmail() {
		return email;
	}

	public String getPhotoUrl() {
		return photoUrl;
	}

	public String getResumeUrl() {
		return resumeUrl;
	}
}
