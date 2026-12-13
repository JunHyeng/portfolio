package com.akin.portfolio.domain.publish.dto;

import com.akin.portfolio.domain.career.Career;
import com.akin.portfolio.domain.certificate.Certificate;
import com.akin.portfolio.domain.certificate.CertificateType;
import com.akin.portfolio.domain.link.Link;
import com.akin.portfolio.domain.profile.Profile;
import com.akin.portfolio.domain.project.Project;
import com.akin.portfolio.domain.skill.Skill;
import com.akin.portfolio.domain.skill.SkillLevel;
import java.time.Instant;
import java.util.List;

/**
 * 사이트 전체 공개 데이터 (GET /api/public/content = 프론트 content.json).
 * 모양은 프론트 frontend/src/types/content.ts 의 SiteContent와 1:1 (3-5) — 이름·순서를 바꾸면 프론트 타입도 같이 바꾼다.
 * 관리용 값(id, published, sortOrder, 만든·고친 시각)은 넣지 않는다.
 */
public record PublicContentResponse(
		ProfileItem profile,
		List<ProjectItem> projects,
		List<CareerItem> careers,
		List<CertificateItem> certificates,
		List<SkillItem> skills,
		List<LinkItem> links,
		/* 만든 시각 (ISO 8601, UTC) */
		Instant generatedAt) {

	public record ProfileItem(
			String nameKo, String nameEn, String title, String tagline, String summary, String email,
			String photoUrl, String resumeUrl) {

		public static ProfileItem from(Profile p) {
			return new ProfileItem(p.getNameKo(), p.getNameEn(), p.getTitle(), p.getTagline(), p.getSummary(),
					p.getEmail(), p.getPhotoUrl(), p.getResumeUrl());
		}
	}

	/** order = 공개 프로젝트 안에서의 표시 순서 (1부터, 비공개를 빼고 빈칸 없이) */
	public record ProjectItem(
			String slug, int order, String title, String summary, String period, String team, String role,
			List<String> stack, String coverUrl, List<ImageItem> images,
			String problem, String contributions, String troubleshooting, String results,
			String githubUrl, String demoUrl) {

		public static ProjectItem from(Project p, int order) {
			return new ProjectItem(p.getSlug(), order, p.getTitle(), p.getSummary(), p.getPeriod(), p.getTeam(),
					p.getRole(), List.copyOf(p.getStack()), p.getCoverUrl(),
					p.getImages().stream().map(image -> new ImageItem(image.getUrl(), image.getAlt())).toList(),
					p.getProblem(), p.getContributions(), p.getTroubleshooting(), p.getResults(),
					p.getGithubUrl(), p.getDemoUrl());
		}
	}

	public record ImageItem(String url, String alt) {
	}

	public record CareerItem(String company, String role, String period, String description) {

		public static CareerItem from(Career c) {
			return new CareerItem(c.getCompany(), c.getRole(), c.getPeriod(), c.getDescription());
		}
	}

	public record CertificateItem(String name, CertificateType type, String acquiredAt) {

		public static CertificateItem from(Certificate c) {
			return new CertificateItem(c.getName(), c.getType(), c.getAcquiredAt());
		}
	}

	public record SkillItem(String name, SkillLevel level) {

		public static SkillItem from(Skill s) {
			return new SkillItem(s.getName(), s.getLevel());
		}
	}

	public record LinkItem(String label, String url) {

		public static LinkItem from(Link l) {
			return new LinkItem(l.getLabel(), l.getUrl());
		}
	}
}
