package com.akin.portfolio.global.config;

import com.akin.portfolio.domain.track.TrackProperties;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableScheduling;

/**
 * 방문 기록 (TA-2) — {@code app.track} 설정을 읽고, 매일 정리 작업(@Scheduled)이 돌게 스케줄러를 켠다.
 */
@Configuration
@EnableScheduling
@EnableConfigurationProperties(TrackProperties.class)
public class TrackConfig {
}
