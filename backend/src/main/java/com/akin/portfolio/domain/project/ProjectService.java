package com.akin.portfolio.domain.project;

import com.akin.portfolio.domain.project.dto.ProjectResponse;
import com.akin.portfolio.domain.project.dto.ProjectSummaryResponse;
import com.akin.portfolio.global.error.BusinessException;
import com.akin.portfolio.global.error.ErrorCode;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * 관리자 프로젝트 기능 (3-9 "관리자 API — 프로젝트"): 목록·상세·생성·전체 수정·공개 토글·순서 변경·삭제.
 * Entity 대신 응답 DTO를 돌려준다 — 태그·이미지는 트랜잭션 안에서만 읽을 수 있어서 (open-in-view: false).
 */
@Service
@Transactional(readOnly = true)
public class ProjectService {

	private final ProjectRepository projectRepository;

	public ProjectService(ProjectRepository projectRepository) {
		this.projectRepository = projectRepository;
	}

	/** 목록 — 비공개 포함, 순서대로 */
	public List<ProjectSummaryResponse> findAll() {
		return projectRepository.findAllByOrderBySortOrderAsc().stream()
				.map(ProjectSummaryResponse::from)
				.toList();
	}

	public ProjectResponse findById(Long id) {
		return ProjectResponse.from(getProject(id));
	}

	/** 생성 — slug가 겹치면 409, 새 프로젝트는 비공개로 맨 뒤에 */
	@Transactional
	public ProjectResponse create(ProjectContent content) {
		if (projectRepository.existsBySlug(content.slug())) {
			throw slugDuplicated(content.slug());
		}
		int lastOrder = projectRepository.findMaxSortOrder();
		Project saved = projectRepository.save(new Project(content, lastOrder + 1));
		return ProjectResponse.from(saved);
	}

	/** 전체 수정 — 자기 자신의 slug는 그대로 써도 된다. 공개 여부·순서는 바뀌지 않는다 */
	@Transactional
	public ProjectResponse update(Long id, ProjectContent content) {
		Project project = getProject(id);
		if (projectRepository.existsBySlugAndIdNot(content.slug(), id)) {
			throw slugDuplicated(content.slug());
		}
		project.update(content);
		projectRepository.flush(); // updated_at은 DB에 반영될 때 채워지므로, 응답에 새 시각이 담기게
		return ProjectResponse.from(project);
	}

	/** 공개/비공개 */
	@Transactional
	public ProjectSummaryResponse changeVisibility(Long id, boolean published) {
		Project project = getProject(id);
		project.changeVisibility(published);
		projectRepository.flush();
		return ProjectSummaryResponse.from(project);
	}

	/**
	 * 순서 변경 — ids의 순서대로 1, 2, 3 ... 을 매긴다 (드래그 결과를 통째로 받음).
	 * 모든 프로젝트가 빠짐없이 한 번씩 있어야 한다. 아니면 400 (화면이 오래된 목록을 보낸 경우 등).
	 */
	@Transactional
	public List<ProjectSummaryResponse> reorder(List<Long> ids) {
		List<Project> projects = projectRepository.findAll();
		if (!isSameSet(ids, projects)) {
			throw new BusinessException(ErrorCode.INVALID_INPUT,
					"순서 목록에 모든 프로젝트가 한 번씩 있어야 합니다. 목록을 새로 불러온 뒤 다시 시도해 주세요.");
		}
		Map<Long, Project> byId = projects.stream().collect(Collectors.toMap(Project::getId, Function.identity()));
		for (int i = 0; i < ids.size(); i++) {
			byId.get(ids.get(i)).changeSortOrder(i + 1);
		}
		projectRepository.flush();
		return ids.stream().map(byId::get).map(ProjectSummaryResponse::from).toList();
	}

	/** 삭제 — 이미지·태그도 같이 지워지고(DB), 남은 프로젝트의 순서를 1부터 다시 매긴다 */
	@Transactional
	public void delete(Long id) {
		Project project = getProject(id);
		projectRepository.delete(project);
		projectRepository.flush();

		List<Project> remaining = projectRepository.findAllByOrderBySortOrderAsc();
		for (int i = 0; i < remaining.size(); i++) {
			remaining.get(i).changeSortOrder(i + 1);
		}
	}

	private Project getProject(Long id) {
		return projectRepository.findById(id)
				.orElseThrow(() -> new BusinessException(ErrorCode.PROJECT_NOT_FOUND));
	}

	private static BusinessException slugDuplicated(String slug) {
		return new BusinessException(ErrorCode.SLUG_DUPLICATED, "slug '" + slug + "'는 이미 다른 프로젝트가 쓰고 있습니다.");
	}

	private static boolean isSameSet(List<Long> ids, List<Project> projects) {
		if (ids == null || ids.size() != projects.size()) {
			return false;
		}
		var unique = new HashSet<>(ids);
		return unique.size() == ids.size()
				&& projects.stream().map(Project::getId).allMatch(unique::contains);
	}
}
