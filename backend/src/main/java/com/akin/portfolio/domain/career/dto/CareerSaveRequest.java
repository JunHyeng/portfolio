package com.akin.portfolio.domain.career.dto;

import static com.akin.portfolio.global.common.InputRules.text;

import com.akin.portfolio.domain.career.CareerContent;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/**
 * 경력 생성(POST)·수정(PUT) 요청 본문 — 둘의 값이 같아서 공용 (9-2 `XxxSaveRequest`).
 * 회사·역할·기간 필수, 설명은 비우면 "". 길이는 V1 테이블과 같다.
 */
public record CareerSaveRequest(
		@NotBlank(message = "회사(또는 과정) 이름을 입력해 주세요.")
		@Size(max = 100, message = "회사 이름은 100자 이하로 입력해 주세요.")
		String company,

		@NotBlank(message = "역할을 입력해 주세요. (예: 웹퍼블리셔)")
		@Size(max = 100, message = "역할은 100자 이하로 입력해 주세요.")
		String role,

		@NotBlank(message = "기간을 입력해 주세요. (예: 2022.08 – 2023.10)")
		@Size(max = 50, message = "기간은 50자 이하로 입력해 주세요.")
		String period,

		@Size(max = 1_000, message = "설명은 1,000자 이하로 입력해 주세요.")
		String description) {

	public CareerContent toContent() {
		return new CareerContent(company.strip(), role.strip(), period.strip(), text(description));
	}
}
