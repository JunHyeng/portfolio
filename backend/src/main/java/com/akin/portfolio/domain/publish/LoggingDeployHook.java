package com.akin.portfolio.domain.publish;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

/** dev 기본 — Vercel을 부르지 않고 로그만 남긴다 (내 PC에서 버튼을 눌러도 운영 사이트가 다시 빌드되지 않게) */
public class LoggingDeployHook implements DeployHook {

	private static final Logger log = LoggerFactory.getLogger(LoggingDeployHook.class);

	@Override
	public void trigger() {
		log.info("[dev] 사이트 반영 요청 — Deploy Hook 주소가 없어 Vercel은 부르지 않음");
	}
}
