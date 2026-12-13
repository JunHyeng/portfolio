package com.akin.portfolio.domain.link;

import com.akin.portfolio.domain.link.dto.LinkResponse;
import com.akin.portfolio.domain.link.dto.LinkSaveRequest;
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

/** 관리자 API — 외부 링크 (3-9: 경력과 같은 패턴) */
@RestController
@RequestMapping("/api/admin/links")
@Tag(name = "관리자 - 링크")
@SecurityRequirement(name = OpenApiConfig.BEARER_AUTH)
public class LinkController {

	private final LinkService linkService;

	public LinkController(LinkService linkService) {
		this.linkService = linkService;
	}

	@GetMapping
	@Operation(summary = "목록 (순서대로)")
	public List<LinkResponse> findAll() {
		return linkService.findAll();
	}

	@PostMapping
	@Operation(summary = "생성 (맨 뒤에)")
	public ResponseEntity<LinkResponse> create(@Valid @RequestBody LinkSaveRequest request) {
		LinkResponse created = linkService.create(request.toContent());
		return ResponseEntity.created(URI.create("/api/admin/links/" + created.id())).body(created);
	}

	@PutMapping("/{id}")
	@Operation(summary = "수정 (순서는 그대로)")
	public LinkResponse update(@PathVariable Long id, @Valid @RequestBody LinkSaveRequest request) {
		return linkService.update(id, request.toContent());
	}

	@DeleteMapping("/{id}")
	@Operation(summary = "삭제")
	public ResponseEntity<Void> delete(@PathVariable Long id) {
		linkService.delete(id);
		return ResponseEntity.noContent().build();
	}

	@PutMapping("/order")
	@Operation(summary = "순서 변경 (전체 id를 새 순서대로)")
	public List<LinkResponse> reorder(@Valid @RequestBody OrderRequest request) {
		return linkService.reorder(request.ids());
	}
}
