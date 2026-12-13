package com.akin.portfolio.domain.certificate.dto;

import com.akin.portfolio.domain.certificate.Certificate;
import com.akin.portfolio.domain.certificate.CertificateType;
import java.time.LocalDateTime;

/** 관리자 자격증·학력 한 줄 (type은 "CERTIFICATE" / "EDUCATION") */
public record CertificateResponse(
		Long id,
		String name,
		CertificateType type,
		String acquiredAt,
		int sortOrder,
		LocalDateTime updatedAt) {

	public static CertificateResponse from(Certificate certificate) {
		return new CertificateResponse(
				certificate.getId(),
				certificate.getName(),
				certificate.getType(),
				certificate.getAcquiredAt(),
				certificate.getSortOrder(),
				certificate.getUpdatedAt());
	}
}
