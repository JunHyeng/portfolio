package com.akin.portfolio.domain.publish;

import com.akin.portfolio.global.common.BaseTimeEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.LocalDateTime;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

/** "사이트에 반영" 기록 (테이블 publish_log, 3-5) — 누를 때마다 1행. 고치지 않는다 */
@Entity
@Table(name = "publish_log")
public class PublishLog extends BaseTimeEntity {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Enumerated(EnumType.STRING)
	@JdbcTypeCode(SqlTypes.VARCHAR)
	@Column(nullable = false, length = 20)
	private PublishStatus status;

	@Column(name = "requested_at", nullable = false)
	private LocalDateTime requestedAt;

	protected PublishLog() {
		// JPA용
	}

	public PublishLog(PublishStatus status, LocalDateTime requestedAt) {
		this.status = status;
		this.requestedAt = requestedAt;
	}

	public Long getId() {
		return id;
	}

	public PublishStatus getStatus() {
		return status;
	}

	public LocalDateTime getRequestedAt() {
		return requestedAt;
	}
}
