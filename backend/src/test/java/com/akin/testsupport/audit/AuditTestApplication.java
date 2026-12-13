package com.akin.testsupport.audit;

import com.akin.portfolio.global.config.JpaAuditingConfig;
import org.springframework.boot.SpringBootConfiguration;
import org.springframework.boot.autoconfigure.EnableAutoConfiguration;
import org.springframework.context.annotation.Import;

/**
 * BaseTimeEntity 테스트 전용 설정. 테스트용 Entity를 본 앱(com.akin.portfolio) 밖에 둬서
 * 다른 테스트의 Entity 검사(ddl-auto: validate)에 섞이지 않게 한다.
 */
@SpringBootConfiguration
@EnableAutoConfiguration
@Import(JpaAuditingConfig.class)
class AuditTestApplication {
}
