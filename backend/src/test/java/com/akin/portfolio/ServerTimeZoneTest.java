package com.akin.portfolio;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.TimeZone;
import org.junit.jupiter.api.Test;

/** TA-3 — 서버 시간대는 한국 시각 (운영 서버가 UTC여도) */
class ServerTimeZoneTest {

	@Test
	void 서버를_켜면_기본_시간대가_한국() {
		TimeZone original = TimeZone.getDefault();
		try {
			TimeZone.setDefault(TimeZone.getTimeZone("UTC")); // Render 같은 UTC 서버
			PortfolioApplication.useServerTimeZone();

			assertThat(TimeZone.getDefault().toZoneId()).isEqualTo(PortfolioApplication.ZONE);
		} finally {
			TimeZone.setDefault(original);
		}
	}

	@Test
	void 테스트도_한국_시각으로_돈다() {
		assertThat(TimeZone.getDefault().toZoneId()).isEqualTo(PortfolioApplication.ZONE);
	}
}
