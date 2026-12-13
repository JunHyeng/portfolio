package com.akin.portfolio.domain.skill;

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

/** 기술 스택 (테이블 skill, 3-5) — 홈 Skills 띠·About에 순서대로 나온다 */
@Entity
@Table(name = "skill")
public class Skill extends BaseTimeEntity implements Sortable {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(nullable = false, length = 50)
	private String name;

	/** V1에서 VARCHAR(20) + CHECK — DB 고유 ENUM 타입이 아니라 글자로 저장 (Certificate.type과 같음) */
	@Enumerated(EnumType.STRING)
	@JdbcTypeCode(SqlTypes.VARCHAR)
	@Column(nullable = false, length = 20)
	private SkillLevel level;

	@Column(name = "sort_order", nullable = false)
	private int sortOrder;

	protected Skill() {
		// JPA용
	}

	public Skill(SkillContent content, int sortOrder) {
		this.sortOrder = sortOrder;
		update(content);
	}

	public void update(SkillContent content) {
		this.name = content.name();
		this.level = content.level();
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

	public SkillLevel getLevel() {
		return level;
	}

	@Override
	public int getSortOrder() {
		return sortOrder;
	}
}
