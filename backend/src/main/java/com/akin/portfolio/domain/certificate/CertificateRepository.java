package com.akin.portfolio.domain.certificate;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface CertificateRepository extends JpaRepository<Certificate, Long> {

	/** 관리자 목록·공개 데이터(T10-4) — 순서대로 (종류 섞여 있음, 화면이 종류별로 나눔) */
	List<Certificate> findAllByOrderBySortOrderAsc();

	/** 새 항목을 맨 뒤에 붙이려고 (없으면 0) */
	@Query("SELECT COALESCE(MAX(c.sortOrder), 0) FROM Certificate c")
	int findMaxSortOrder();
}
