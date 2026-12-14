package com.akin.portfolio.domain.track;

import java.time.LocalDate;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

public interface DailySaltRepository extends JpaRepository<DailySalt, LocalDate> {

	/** 그날보다 앞선 salt를 모두 지운다. 지운 행 수 */
	@Modifying
	@Transactional
	@Query("DELETE FROM DailySalt s WHERE s.day < :day")
	int deleteBefore(@Param("day") LocalDate day);
}
