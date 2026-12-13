package com.akin.portfolio.domain.publish;

import static org.assertj.core.api.Assertions.assertThat;

import jakarta.persistence.EntityManagerFactory;
import org.hibernate.SessionFactory;
import org.hibernate.stat.Statistics;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

/**
 * T10-4 — 공개 데이터를 만들 때 SQL 수가 프로젝트 수에 비례해 늘지 않는지 (N+1, 9-2 보류 → 해결).
 * 프로필 1 + 공개 프로젝트 1 + 태그 1 + 이미지 1 + 경력·자격증·기술·링크 4 = 8개 이하여야 한다.
 */
@SpringBootTest(properties = "spring.jpa.properties.hibernate.generate_statistics=true")
class PublicContentQueryCountTest {

	@Autowired
	private PublicContentService service;

	@Autowired
	private EntityManagerFactory entityManagerFactory;

	private Statistics statistics;

	@BeforeEach
	void setUp() {
		statistics = entityManagerFactory.unwrap(SessionFactory.class).getStatistics();
		statistics.clear();
	}

	@Test
	void 공개_프로젝트_7개여도_SQL은_8개_이하() {
		var content = service.getContent();

		assertThat(content.projects()).hasSize(7);
		assertThat(statistics.getPrepareStatementCount()).isLessThanOrEqualTo(8);
	}
}
