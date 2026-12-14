package com.akin.portfolio.domain.track;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.LocalDate;

/**
 * 순방문자 해시용 그날의 salt (테이블 daily_salt) — 날짜당 1행.
 * DB에 두는 이유: 무료 서버가 잠들었다 깨도 같은 날은 같은 salt → 같은 사람을 두 번 세지 않게.
 * 지난 날짜 행은 지운다 → 지난 해시는 되돌릴 수 없음.
 */
@Entity
@Table(name = "daily_salt")
public class DailySalt {

	@Id
	@Column(name = "salt_day")
	private LocalDate day;

	@Column(nullable = false, length = 64)
	private String salt;

	protected DailySalt() {
		// JPA용
	}

	public DailySalt(LocalDate day, String salt) {
		this.day = day;
		this.salt = salt;
	}

	public LocalDate getDay() {
		return day;
	}

	public String getSalt() {
		return salt;
	}
}
