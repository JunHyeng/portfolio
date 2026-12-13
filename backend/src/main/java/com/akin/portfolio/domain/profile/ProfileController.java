package com.akin.portfolio.domain.profile;

import com.akin.portfolio.domain.profile.dto.ProfileResponse;
import com.akin.portfolio.domain.profile.dto.ProfileUpdateRequest;
import com.akin.portfolio.global.config.OpenApiConfig;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** 관리자 API — 프로필 (3-9). 하나뿐이라 id 없이 GET·PUT만 */
@RestController
@RequestMapping("/api/admin/profile")
@Tag(name = "관리자 - 프로필")
@SecurityRequirement(name = OpenApiConfig.BEARER_AUTH)
public class ProfileController {

	private final ProfileService profileService;

	public ProfileController(ProfileService profileService) {
		this.profileService = profileService;
	}

	@GetMapping
	@Operation(summary = "조회")
	public ProfileResponse get() {
		return profileService.get();
	}

	@PutMapping
	@Operation(summary = "수정 (전체)")
	public ProfileResponse update(@Valid @RequestBody ProfileUpdateRequest request) {
		return profileService.update(request.toContent());
	}
}
