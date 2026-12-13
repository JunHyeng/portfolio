package com.akin.portfolio.domain.certificate;

import com.akin.portfolio.domain.certificate.dto.CertificateResponse;
import com.akin.portfolio.domain.certificate.dto.CertificateSaveRequest;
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

/** 관리자 API — 자격증·학력 (3-9: 경력과 같은 패턴) */
@RestController
@RequestMapping("/api/admin/certificates")
@Tag(name = "관리자 - 자격증·학력")
@SecurityRequirement(name = OpenApiConfig.BEARER_AUTH)
public class CertificateController {

	private final CertificateService certificateService;

	public CertificateController(CertificateService certificateService) {
		this.certificateService = certificateService;
	}

	@GetMapping
	@Operation(summary = "목록 (순서대로)")
	public List<CertificateResponse> findAll() {
		return certificateService.findAll();
	}

	@PostMapping
	@Operation(summary = "생성 (맨 뒤에)")
	public ResponseEntity<CertificateResponse> create(@Valid @RequestBody CertificateSaveRequest request) {
		CertificateResponse created = certificateService.create(request.toContent());
		return ResponseEntity.created(URI.create("/api/admin/certificates/" + created.id())).body(created);
	}

	@PutMapping("/{id}")
	@Operation(summary = "수정 (순서는 그대로)")
	public CertificateResponse update(@PathVariable Long id, @Valid @RequestBody CertificateSaveRequest request) {
		return certificateService.update(id, request.toContent());
	}

	@DeleteMapping("/{id}")
	@Operation(summary = "삭제")
	public ResponseEntity<Void> delete(@PathVariable Long id) {
		certificateService.delete(id);
		return ResponseEntity.noContent().build();
	}

	@PutMapping("/order")
	@Operation(summary = "순서 변경 (전체 id를 새 순서대로)")
	public List<CertificateResponse> reorder(@Valid @RequestBody OrderRequest request) {
		return certificateService.reorder(request.ids());
	}
}
