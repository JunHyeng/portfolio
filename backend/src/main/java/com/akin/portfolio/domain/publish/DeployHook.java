package com.akin.portfolio.domain.publish;

/**
 * 사이트 다시 만들기 요청 보내기.
 * 운영: {@link VercelDeployHook} (Vercel Deploy Hook 주소로 POST) / dev 기본: {@link LoggingDeployHook} (로그만)
 */
public interface DeployHook {

	/** 요청이 받아들여지지 않으면 예외 (주소 오류·네트워크·Vercel 오류) */
	void trigger();
}
