package com.akin.portfolio.global.config;

import com.akin.portfolio.domain.publish.DeployHook;
import com.akin.portfolio.domain.publish.LoggingDeployHook;
import com.akin.portfolio.domain.publish.VercelDeployHook;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * 사이트 반영 방식 고르기 (T11-3) — {@code app.publish.hook}
 * - vercel: 운영(prod는 이것만). VERCEL_DEPLOY_HOOK_URL이 비었거나 https가 아니면 서버가 켜지지 않는다
 * - log: dev 기본. Vercel을 부르지 않고 로그만
 */
@Configuration
@EnableConfigurationProperties(PublishConfig.PublishProperties.class)
public class PublishConfig {

	/**
	 * @param hook          vercel 또는 log
	 * @param deployHookUrl Vercel → Settings → Git → Deploy Hooks에서 만든 주소 (비밀값)
	 */
	@ConfigurationProperties(prefix = "app.publish")
	public record PublishProperties(String hook, String deployHookUrl) {
	}

	@Bean
	public DeployHook deployHook(PublishProperties properties) {
		String hook = properties.hook() == null ? "" : properties.hook();
		return switch (hook) {
			case "vercel" -> new VercelDeployHook(properties.deployHookUrl());
			case "log" -> new LoggingDeployHook();
			default -> throw new IllegalArgumentException(
					"app.publish.hook은 vercel 또는 log여야 합니다. (지금: '" + hook + "')");
		};
	}
}
