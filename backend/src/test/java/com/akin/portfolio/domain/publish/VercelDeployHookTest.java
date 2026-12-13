package com.akin.portfolio.domain.publish;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatCode;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.sun.net.httpserver.HttpServer;
import java.io.IOException;
import java.net.InetSocketAddress;
import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

/** Vercel 호출 — 내 PC에 작은 가짜 HTTP 서버를 띄워 진짜로 요청을 보내 본다 (Vercel·인터넷 없이) */
class VercelDeployHookTest {

	private HttpServer server;
	private final List<String> received = new ArrayList<>();
	private volatile int responseStatus = 201;
	private volatile long delayMillis;

	@BeforeEach
	void startServer() throws IOException {
		server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
		server.createContext("/v1/integrations/deploy/prj_test/secret", exchange -> {
			received.add(exchange.getRequestMethod() + " " + exchange.getRequestURI().getPath()
					+ " body=" + exchange.getRequestBody().readAllBytes().length);
			try {
				Thread.sleep(delayMillis);
			} catch (InterruptedException e) {
				Thread.currentThread().interrupt();
			}
			byte[] body = "{\"job\":{\"id\":\"x\",\"state\":\"PENDING\"}}".getBytes();
			exchange.sendResponseHeaders(responseStatus, body.length);
			exchange.getResponseBody().write(body);
			exchange.close();
		});
		server.start();
	}

	@AfterEach
	void stopServer() {
		server.stop(0);
	}

	private VercelDeployHook hook(String path) {
		return new VercelDeployHook("http://127.0.0.1:" + server.getAddress().getPort() + path, Duration.ofMillis(500));
	}

	@Test
	void 훅_주소로_본문_없이_POST한다() {
		assertThatCode(() -> hook("/v1/integrations/deploy/prj_test/secret").trigger()).doesNotThrowAnyException();

		assertThat(received).containsExactly("POST /v1/integrations/deploy/prj_test/secret body=0");
	}

	@Test
	void Vercel이_오류를_주면_예외() {
		responseStatus = 500;
		assertThatThrownBy(() -> hook("/v1/integrations/deploy/prj_test/secret").trigger())
				.isInstanceOf(RuntimeException.class);

		// 훅이 지워졌거나 주소가 틀림
		assertThatThrownBy(() -> hook("/v1/integrations/deploy/prj_test/wrong").trigger())
				.isInstanceOf(RuntimeException.class);
	}

	@Test
	void 응답이_늦으면_기다리지_않고_예외() {
		delayMillis = 2000;

		long start = System.nanoTime();
		assertThatThrownBy(() -> hook("/v1/integrations/deploy/prj_test/secret").trigger())
				.isInstanceOf(RuntimeException.class);
		assertThat(Duration.ofNanos(System.nanoTime() - start)).isLessThan(Duration.ofMillis(1800));
	}

	@Test
	void 서버에_닿지_않으면_예외() {
		server.stop(0);
		assertThatThrownBy(() -> hook("/v1/integrations/deploy/prj_test/secret").trigger())
				.isInstanceOf(RuntimeException.class);
	}

	@Test
	void 운영용_생성자는_https_주소만_받고_메시지에_주소를_남기지_않는다() {
		assertThatThrownBy(() -> new VercelDeployHook(null))
				.isInstanceOf(IllegalArgumentException.class).hasMessageContaining("VERCEL_DEPLOY_HOOK_URL");
		assertThatThrownBy(() -> new VercelDeployHook("http://api.vercel.com/v1/integrations/deploy/p/my-secret"))
				.isInstanceOf(IllegalArgumentException.class).message().doesNotContain("my-secret");
		assertThatCode(() -> new VercelDeployHook("https://api.vercel.com/v1/integrations/deploy/p/s"))
				.doesNotThrowAnyException();
	}
}
