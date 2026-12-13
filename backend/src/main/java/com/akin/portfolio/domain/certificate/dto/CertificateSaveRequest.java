package com.akin.portfolio.domain.certificate.dto;

import static com.akin.portfolio.global.common.InputRules.text;

import com.akin.portfolio.domain.certificate.CertificateContent;
import com.akin.portfolio.domain.certificate.CertificateType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/**
 * 자격증·학력 생성(POST)·수정(PUT) 요청 본문 (공용).
 * type은 enum 대신 글자로 받아 검사한다 — 틀린 값이 "JSON 오류"가 아니라 type 칸의 오류 메시지로 나가게.
 */
public record CertificateSaveRequest(
		@NotBlank(message = "이름을 입력해 주세요. (예: 정보처리기사, 대진대학교 컴퓨터공학과 졸업)")
		@Size(max = 200, message = "이름은 200자 이하로 입력해 주세요.")
		String name,

		@NotNull(message = "종류를 골라 주세요.")
		@Pattern(regexp = "CERTIFICATE|EDUCATION", message = "종류는 CERTIFICATE(자격증) 또는 EDUCATION(학력)만 쓸 수 있습니다.")
		String type,

		@Size(max = 20, message = "취득 시기는 20자 이하로 입력해 주세요. (예: 2022)")
		String acquiredAt) {

	public CertificateContent toContent() {
		return new CertificateContent(name.strip(), CertificateType.valueOf(type), text(acquiredAt));
	}
}
