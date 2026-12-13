package com.akin.portfolio.domain.skill;

import com.akin.portfolio.domain.skill.dto.SkillResponse;
import com.akin.portfolio.domain.skill.dto.SkillSaveRequest;
import com.akin.portfolio.global.common.OrderRequest;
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
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** 관리자 API — 기술 스택 (3-9: 경력과 같은 패턴) */
@RestController
@RequestMapping("/api/admin/skills")
@Tag(name = "관리자 - 기술")
@SecurityRequirement(name = OpenApiConfig.BEARER_AUTH)
public class SkillController {

	private final SkillService skillService;

	public SkillController(SkillService skillService) {
		this.skillService = skillService;
	}

	@GetMapping
	@Operation(summary = "목록 (순서대로)")
	public List<SkillResponse> findAll() {
		return skillService.findAll();
	}

	@PostMapping
	@Operation(summary = "생성 (맨 뒤에)")
	public ResponseEntity<SkillResponse> create(@Valid @RequestBody SkillSaveRequest request) {
		SkillResponse created = skillService.create(request.toContent());
		return ResponseEntity.created(URI.create("/api/admin/skills/" + created.id())).body(created);
	}

	@PutMapping("/{id}")
	@Operation(summary = "수정 (순서는 그대로)")
	public SkillResponse update(@PathVariable Long id, @Valid @RequestBody SkillSaveRequest request) {
		return skillService.update(id, request.toContent());
	}

	@DeleteMapping("/{id}")
	@Operation(summary = "삭제")
	public ResponseEntity<Void> delete(@PathVariable Long id) {
		skillService.delete(id);
		return ResponseEntity.noContent().build();
	}

	@PutMapping("/order")
	@Operation(summary = "순서 변경 (전체 id를 새 순서대로)")
	public List<SkillResponse> reorder(@Valid @RequestBody OrderRequest request) {
		return skillService.reorder(request.ids());
	}
}
