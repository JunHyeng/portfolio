package com.akin.testsupport.audit;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.LocalDateTime;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;

/** 저장하면 created_at·updated_at이 채워지고, 고치면 updated_at만 바뀌는지 */
@DataJpaTest(properties = {
		"spring.flyway.enabled=false", // 테스트용 테이블은 JPA가 만든다
		"spring.jpa.hibernate.ddl-auto=create-drop",
})
class BaseTimeEntityTest {

	@Autowired
	private AuditSampleRepository repository;

	@Test
	void 저장하면_만든_시각과_고친_시각이_채워진다() {
		LocalDateTime before = LocalDateTime.now().minusSeconds(1);

		AuditSample saved = repository.saveAndFlush(new AuditSample("처음"));

		assertThat(saved.getCreatedAt()).isAfter(before);
		assertThat(saved.getUpdatedAt()).isAfter(before);
	}

	@Test
	void 고치면_고친_시각만_바뀐다() throws InterruptedException {
		AuditSample saved = repository.saveAndFlush(new AuditSample("처음"));
		LocalDateTime createdAt = saved.getCreatedAt();
		LocalDateTime firstUpdatedAt = saved.getUpdatedAt();

		Thread.sleep(20);
		saved.rename("고침");
		AuditSample updated = repository.saveAndFlush(saved);

		assertThat(updated.getCreatedAt()).isEqualTo(createdAt);
		assertThat(updated.getUpdatedAt()).isAfter(firstUpdatedAt);
	}
}
