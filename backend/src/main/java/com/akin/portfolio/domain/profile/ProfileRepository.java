package com.akin.portfolio.domain.profile;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProfileRepository extends JpaRepository<Profile, Long> {

	/** 하나뿐인 프로필 — 혹시 여러 행이면 가장 먼저 만든 것 */
	Optional<Profile> findFirstByOrderByIdAsc();
}
