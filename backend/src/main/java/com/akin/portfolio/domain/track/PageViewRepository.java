package com.akin.portfolio.domain.track;

import java.time.LocalDateTime;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

public interface PageViewRepository extends JpaRepository<PageView, Long> {

	/** 보관 기간이 지난 행을 한 번에 지운다 (행마다 읽어 지우지 않게 DELETE 한 줄). 지운 행 수 */
	@Modifying
	@Transactional
	@Query("DELETE FROM PageView p WHERE p.viewedAt < :before")
	int deleteViewedBefore(@Param("before") LocalDateTime before);
}
