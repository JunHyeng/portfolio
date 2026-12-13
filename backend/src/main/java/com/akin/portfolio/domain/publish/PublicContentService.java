package com.akin.portfolio.domain.publish;

import com.akin.portfolio.domain.career.CareerRepository;
import com.akin.portfolio.domain.certificate.CertificateRepository;
import com.akin.portfolio.domain.link.LinkRepository;
import com.akin.portfolio.domain.profile.ProfileRepository;
import com.akin.portfolio.domain.project.Project;
import com.akin.portfolio.domain.project.ProjectRepository;
import com.akin.portfolio.domain.publish.dto.PublicContentResponse;
import com.akin.portfolio.domain.publish.dto.PublicContentResponse.CareerItem;
import com.akin.portfolio.domain.publish.dto.PublicContentResponse.CertificateItem;
import com.akin.portfolio.domain.publish.dto.PublicContentResponse.LinkItem;
import com.akin.portfolio.domain.publish.dto.PublicContentResponse.ProfileItem;
import com.akin.portfolio.domain.publish.dto.PublicContentResponse.ProjectItem;
import com.akin.portfolio.domain.publish.dto.PublicContentResponse.SkillItem;
import com.akin.portfolio.domain.skill.SkillRepository;
import com.akin.portfolio.global.error.BusinessException;
import com.akin.portfolio.global.error.ErrorCode;
import java.time.Instant;
import java.util.List;
import java.util.stream.IntStream;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * 사이트 공개 데이터를 한 번에 모은다 (Vercel 빌드가 1번 호출, 3-1 "런타임 API 호출 금지").
 * 프로젝트는 공개만, 모든 목록은 순서대로. 태그·이미지는 한꺼번에 읽어 쿼리 수가 프로젝트 수에 비례하지 않게
 * (hibernate.default_batch_fetch_size, application.yml).
 */
@Service
@Transactional(readOnly = true)
public class PublicContentService {

	private final ProfileRepository profileRepository;
	private final ProjectRepository projectRepository;
	private final CareerRepository careerRepository;
	private final CertificateRepository certificateRepository;
	private final SkillRepository skillRepository;
	private final LinkRepository linkRepository;

	public PublicContentService(ProfileRepository profileRepository, ProjectRepository projectRepository,
			CareerRepository careerRepository, CertificateRepository certificateRepository,
			SkillRepository skillRepository, LinkRepository linkRepository) {
		this.profileRepository = profileRepository;
		this.projectRepository = projectRepository;
		this.careerRepository = careerRepository;
		this.certificateRepository = certificateRepository;
		this.skillRepository = skillRepository;
		this.linkRepository = linkRepository;
	}

	public PublicContentResponse getContent() {
		ProfileItem profile = profileRepository.findFirstByOrderByIdAsc()
				.map(ProfileItem::from)
				.orElseThrow(() -> new BusinessException(ErrorCode.PROFILE_NOT_FOUND));

		List<Project> published = projectRepository.findAllByPublishedTrueOrderBySortOrderAsc();
		List<ProjectItem> projects = IntStream.range(0, published.size())
				.mapToObj(i -> ProjectItem.from(published.get(i), i + 1))
				.toList();

		return new PublicContentResponse(
				profile,
				projects,
				careerRepository.findAllByOrderBySortOrderAsc().stream().map(CareerItem::from).toList(),
				certificateRepository.findAllByOrderBySortOrderAsc().stream().map(CertificateItem::from).toList(),
				skillRepository.findAllByOrderBySortOrderAsc().stream().map(SkillItem::from).toList(),
				linkRepository.findAllByOrderBySortOrderAsc().stream().map(LinkItem::from).toList(),
				Instant.now());
	}
}
