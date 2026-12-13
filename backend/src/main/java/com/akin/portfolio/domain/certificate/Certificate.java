package com.akin.portfolio.domain.certificate;

import com.akin.portfolio.global.common.BaseTimeEntity;
import com.akin.portfolio.global.common.Sortable;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

/** 자격증 + 학력 (테이블 certificate, 3-5) — About에 종류별로 순서대로 나온다 */
@Entity
@Table(name = "certificate")
public class Certificate extends BaseTimeEntity implements Sortable {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(nullable = false, length = 200)
	private String name;

	/** V1에서 VARCHAR(20) + CHECK — DB 고유 ENUM 타입이 아니라 글자로 저장 */
	@Enumerated(EnumType.STRING)
	@JdbcTypeCode(SqlTypes.VARCHAR)
	@Column(nullable = false, length = 20)
	private CertificateType type;

	/** 취득·졸업 시기 (예: "2022"). 모르면 "" */
	@Column(name = "acquired_at", nullable = false, length = 20)
	private String acquiredAt;

	@Column(name = "sort_order", nullable = false)
	private int sortOrder;

	protected Certificate() {
		// JPA용
	}

	public Certificate(CertificateContent content, int sortOrder) {
		this.sortOrder = sortOrder;
		update(content);
	}

	public void update(CertificateContent content) {
		this.name = content.name();
		this.type = content.type();
		this.acquiredAt = content.acquiredAt();
	}

	@Override
	public void changeSortOrder(int sortOrder) {
		this.sortOrder = sortOrder;
	}

	@Override
	public Long getId() {
		return id;
	}

	public String getName() {
		return name;
	}

	public CertificateType getType() {
		return type;
	}

	public String getAcquiredAt() {
		return acquiredAt;
	}

	@Override
	public int getSortOrder() {
		return sortOrder;
	}
}
