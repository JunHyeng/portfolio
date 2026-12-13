package com.akin.portfolio.domain.publish;

/**
 * "사이트에 반영" 결과 (publish_log.status).
 * Vercel Deploy Hook은 "빌드 요청을 받았다"까지만 알려 준다 — 실제 빌드 성공 여부는 Vercel 화면에서 확인.
 */
public enum PublishStatus {
	/** Vercel이 빌드 요청을 받음 (1~2분 뒤 사이트 반영) */
	REQUESTED,
	/** Vercel 호출 실패 (주소 오류·네트워크·Vercel 오류) — 1분 제한에 세지 않아 바로 다시 누를 수 있음 */
	FAILED
}
