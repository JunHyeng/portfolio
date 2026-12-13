package com.akin.portfolio.domain.career;

import com.akin.portfolio.domain.career.dto.CareerResponse;
import com.akin.portfolio.domain.career.dto.CareerSaveRequest;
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

/** 관리자 API — 경력 (3-9: GET, POST, PUT /{id}, DELETE /{id}, PUT /order). 목록 화면에서 인라인 편집이라 상세 조회는 없음 */
@RestController
@RequestMapping("/api/admin/careers")
@Tag(name = "관리자 - 경력")
@SecurityRequirement(name = OpenApiConfig.BEARER_AUTH)
public class CareerController {

	private final CareerService careerService;

	public CareerController(CareerService careerService) {
		this.careerService = careerService;
	}

	@GetMapping
	@Operation(summary = "목록 (순서대로)")
	public List<CareerResponse> findAll() {
		return careerService.findAll();
	}

	@PostMapping
	@Operation(summary = "생성 (맨 뒤에)")
	public ResponseEntity<CareerResponse> create(@Valid @RequestBody CareerSaveRequest request) {
		CareerResponse created = careerService.create(request.toContent());
		return ResponseEntity.created(URI.create("/api/admin/careers/" + created.id())).body(created);
	}

	@PutMapping("/{id}")
	@Operation(summary = "수정 (순서는 그대로)")
	public CareerResponse update(@PathVariable Long id, @Valid @RequestBody CareerSaveRequest request) {
		return careerService.update(id, request.toContent());
	}

	@DeleteMapping("/{id}")
	@Operation(summary = "삭제")
	public ResponseEntity<Void> delete(@PathVariable Long id) {
		careerService.delete(id);
		return ResponseEntity.noContent().build();
	}

	@PutMapping("/order")
	@Operation(summary = "순서 변경 (전체 id를 새 순서대로)")
	public List<CareerResponse> reorder(@Valid @RequestBody OrderRequest request) {
		return careerService.reorder(request.ids());
	}
}
