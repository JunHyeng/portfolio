package com.akin.portfolio.domain.publish;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PublishLogRepository extends JpaRepository<PublishLog, Long> {

	/** 대시보드 "마지막 반영" — 성공·실패 상관없이 가장 최근 1건 (같은 시각이면 나중에 넣은 것) */
	Optional<PublishLog> findFirstByOrderByRequestedAtDescIdDesc();

	/** 1분 제한 — 마지막으로 Vercel이 받아 준 요청 */
	Optional<PublishLog> findFirstByStatusOrderByRequestedAtDescIdDesc(PublishStatus status);
}
