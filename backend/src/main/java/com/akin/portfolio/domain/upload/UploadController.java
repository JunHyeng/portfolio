package com.akin.portfolio.domain.upload;

import com.akin.portfolio.domain.upload.dto.UploadResponse;
import com.akin.portfolio.global.config.OpenApiConfig;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.net.URI;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

/** 관리자 API — 업로드 (3-9). multipart/form-data의 file 칸 하나 → 201 {@code { url }} */
@RestController
@RequestMapping("/api/admin/uploads")
@Tag(name = "관리자 - 업로드")
@SecurityRequirement(name = OpenApiConfig.BEARER_AUTH)
public class UploadController {

	private final UploadService uploadService;

	public UploadController(UploadService uploadService) {
		this.uploadService = uploadService;
	}

	@PostMapping(path = "/image", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
	@Operation(summary = "이미지 (jpg·png·webp, 5MB 이하) → 가로 1600px 이하·webp로 저장")
	public ResponseEntity<UploadResponse> image(@RequestParam(name = "file", required = false) MultipartFile file) {
		return created(uploadService.upload(FileKind.IMAGE, file));
	}

	@PostMapping(path = "/resume", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
	@Operation(summary = "이력서 PDF (5MB 이하)")
	public ResponseEntity<UploadResponse> resume(@RequestParam(name = "file", required = false) MultipartFile file) {
		return created(uploadService.upload(FileKind.RESUME, file));
	}

	private ResponseEntity<UploadResponse> created(UploadResponse response) {
		return ResponseEntity.created(URI.create(response.url())).body(response);
	}
}
