package com.akin.portfolio.domain.stats;

import com.akin.portfolio.domain.track.Device;

/** 집계 한 줄: 기기 하나와 조회 수 */
public record DeviceRow(Device device, Long views) {
}
