package com.akin.portfolio.domain.publish;

import java.net.http.HttpClient;
import java.time.Duration;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.web.client.RestClient;

/**
 * Vercel Deploy Hook 호출 (운영) — 훅 주소로 본문 없이 POST하면 Vercel이 main 브랜치를 다시 빌드한다.
 * 빌드 때 프론트가 GET /api/public/content 를 받아 정적 사이트를 새로 만든다 (T15-3).
 * 훅 주소는 아는 사람 누구나 빌드를 돌릴 수 있는 비밀값이라 로그·오류 메시지에 남기지 않는다.
 */
public class VercelDeployHook implements DeployHook {

	static final Duration TIMEOUT = Duration.ofSeconds(10);

	private final RestClient restClient;
	private final String hookUrl;

	public VercelDeployHook(String hookUrl) {
		this(requireHttps(hookUrl), TIMEOUT);
	}

	/** 테스트에서 내 PC의 가짜 서버(http)로, 짧은 대기 시간으로 보낼 때 — 주소 검사 없음 */
	VercelDeployHook(String hookUrl, Duration timeout) {
		HttpClient httpClient = HttpClient.newBuilder().connectTimeout(timeout).build();
		JdkClientHttpRequestFactory factory = new JdkClientHttpRequestFactory(httpClient);
		factory.setReadTimeout(timeout);
		this.restClient = RestClient.builder().requestFactory(factory).build();
		this.hookUrl = hookUrl;
	}

	private static String requireHttps(String hookUrl) {
		if (hookUrl == null || !hookUrl.startsWith("https://")) {
			// 값 자체는 비밀이라 메시지에 넣지 않는다
			throw new IllegalArgumentException(
					"app.publish.deploy-hook-url(VERCEL_DEPLOY_HOOK_URL)이 비었거나 https:// 주소가 아닙니다.");
		}
		return hookUrl;
	}

	@Override
	public void trigger() {
		// 2xx가 아니면 RestClient가 예외를 던진다
		restClient.post().uri(hookUrl).retrieve().toBodilessEntity();
	}
}
