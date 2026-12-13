package com.akin.portfolio.domain.profile;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.akin.portfolio.domain.profile.dto.ProfileResponse;
import com.akin.portfolio.global.config.JpaAuditingConfig;
import com.akin.portfolio.global.error.BusinessException;
import com.akin.portfolio.global.error.ErrorCode;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.boot.jdbc.test.autoconfigure.AutoConfigureTestDatabase;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.JdbcTemplate;

/** T10-1 — ProfileService. dev DB(V1이 넣은 기본 프로필 1행)로 확인하고, 테스트마다 되돌린다 */
@DataJpaTest
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
@Import({ProfileService.class, JpaAuditingConfig.class})
class ProfileServiceTest {

	@Autowired
	private ProfileService service;

	@Autowired
	private JdbcTemplate jdbc;

	private static ProfileContent content() {
		return new ProfileContent("홍길동", "GILDONG HONG", "Backend Engineer", "새 한 줄 문구", "새 소개",
				"new@example.com", "https://img.example.com/me.webp", null);
	}

	@Test
	void V1이_넣은_기본_프로필을_준다() {
		ProfileResponse profile = service.get();

		assertThat(profile.nameKo()).isEqualTo("이준형");
		assertThat(profile.nameEn()).isEqualTo("JUNHYUNG LEE");
		assertThat(profile.email()).isEqualTo("ksna0303@naver.com");
		assertThat(profile.photoUrl()).isNull();
		assertThat(profile.updatedAt()).isNotNull();
	}

	@Test
	void 수정하면_모든_값이_바뀌고_수정_시각이_새로_찍힌다() {
		ProfileResponse before = service.get();

		ProfileResponse updated = service.update(content());

		assertThat(updated.nameKo()).isEqualTo("홍길동");
		assertThat(updated.tagline()).isEqualTo("새 한 줄 문구");
		assertThat(updated.photoUrl()).isEqualTo("https://img.example.com/me.webp");
		assertThat(updated.resumeUrl()).isNull();
		assertThat(updated.updatedAt()).isAfter(before.updatedAt());
		assertThat(service.get()).isEqualTo(updated);
	}

	@Test
	void 수정해도_행은_1개() {
		service.update(content());

		assertThat(jdbc.queryForObject("SELECT COUNT(*) FROM profile", Integer.class)).isEqualTo(1);
	}

	@Test
	void 행이_없으면_PROFILE_NOT_FOUND() {
		jdbc.update("DELETE FROM profile");

		assertThatThrownBy(() -> service.get())
				.isInstanceOf(BusinessException.class)
				.extracting(e -> ((BusinessException) e).getErrorCode())
				.isEqualTo(ErrorCode.PROFILE_NOT_FOUND);
	}
}
