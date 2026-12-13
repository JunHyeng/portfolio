package com.akin.portfolio.domain.career.dto;

import com.akin.portfolio.domain.career.Career;
import java.time.LocalDateTime;

/** 관리자 경력 한 줄 (인라인 편집에 쓸 값 전부) */
public record CareerResponse(
		Long id,
		String company,
		String role,
		String period,
		String description,
		int sortOrder,
		LocalDateTime updatedAt) {

	public static CareerResponse from(Career career) {
		return new CareerResponse(
				career.getId(),
				career.getCompany(),
				career.getRole(),
				career.getPeriod(),
				career.getDescription(),
				career.getSortOrder(),
				career.getUpdatedAt());
	}
}
