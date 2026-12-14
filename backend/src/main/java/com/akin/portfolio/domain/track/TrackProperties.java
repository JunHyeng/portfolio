package com.akin.portfolio.domain.track;

import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * 방문 기록 설정 — {@code app.track}.
 *
 * @param enabled false면 받은 기록을 검사만 하고 저장하지 않는다(204). 운영 true, dev 기본 false(환경변수 TRACK_ENABLED)
 */
@ConfigurationProperties(prefix = "app.track")
public record TrackProperties(boolean enabled) {
}
