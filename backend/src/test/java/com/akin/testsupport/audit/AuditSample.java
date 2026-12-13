package com.akin.testsupport.audit;

import com.akin.portfolio.global.common.BaseTimeEntity;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;

/** BaseTimeEntity를 상속한 테스트용 Entity */
@Entity
class AuditSample extends BaseTimeEntity {

	@Id
	@GeneratedValue
	private Long id;

	private String name;

	protected AuditSample() {
	}

	AuditSample(String name) {
		this.name = name;
	}

	void rename(String name) {
		this.name = name;
	}
}
