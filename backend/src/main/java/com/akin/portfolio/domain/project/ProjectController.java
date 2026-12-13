package com.akin.portfolio.domain.project;

import com.akin.portfolio.domain.project.dto.ProjectOrderRequest;
import com.akin.portfolio.domain.project.dto.ProjectResponse;
import com.akin.portfolio.domain.project.dto.ProjectSaveRequest;
import com.akin.portfolio.domain.project.dto.ProjectSummaryResponse;
import com.akin.portfolio.domain.project.dto.ProjectVisibilityRequest;
import com.akin.portfolio.global.config.OpenApiConfig;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.net.URI;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * 관리자 API — 프로젝트 (3-9). 로그인이 필요한 /api/admin/** 아래 (JWT는 T11-1).
 * 로직은 ProjectService에 두고 여기서는 요청 검증·DTO 변환·응답 상태만 정한다.
 */
@RestController
@RequestMapping("/api/admin/projects")
@Tag(name = "관리자 - 프로젝트")
@SecurityRequirement(name = OpenApiConfig.BEARER_AUTH)
public class ProjectController {

	private final ProjectService projectService;

	public ProjectController(ProjectService projectService) {
		this.projectService = projectService;
	}

	@GetMapping
	@Operation(summary = "목록 (비공개 포함, 순서대로)")
	public List<ProjectSummaryResponse> findAll() {
		return projectService.findAll();
	}

	@GetMapping("/{id}")
	@Operation(summary = "상세")
	public ProjectResponse findById(@PathVariable Long id) {
		return projectService.findById(id);
	}

	@PostMapping
	@Operation(summary = "생성 (비공개로 맨 뒤에)")
	public ResponseEntity<ProjectResponse> create(@Valid @RequestBody ProjectSaveRequest request) {
		ProjectResponse created = projectService.create(request.toContent());
		return ResponseEntity.created(URI.create("/api/admin/projects/" + created.id())).body(created);
	}

	@PutMapping("/{id}")
	@Operation(summary = "전체 수정 (공개 여부·순서는 그대로)")
	public ProjectResponse update(@PathVariable Long id, @Valid @RequestBody ProjectSaveRequest request) {
		return projectService.update(id, request.toContent());
	}

	@PatchMapping("/{id}/visibility")
	@Operation(summary = "공개/비공개")
	public ProjectSummaryResponse changeVisibility(@PathVariable Long id,
			@Valid @RequestBody ProjectVisibilityRequest request) {
		return projectService.changeVisibility(id, request.published());
	}

	@PutMapping("/order")
	@Operation(summary = "순서 변경 (전체 id를 새 순서대로)")
	public List<ProjectSummaryResponse> reorder(@Valid @RequestBody ProjectOrderRequest request) {
		return projectService.reorder(request.ids());
	}

	@DeleteMapping("/{id}")
	@Operation(summary = "삭제 (이미지 포함)")
	public ResponseEntity<Void> delete(@PathVariable Long id) {
		projectService.delete(id);
		return ResponseEntity.noContent().build();
	}
}
