package com.akin.portfolio.domain.auth.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** 로그인 요청 — {@code { "username": "...", "password": "..." }} */
public record LoginRequest(
		@NotBlank(message = "아이디를 입력해 주세요.")
		@Size(max = 100, message = "아이디는 100자 이하로 입력해 주세요.")
		String username,

		@NotBlank(message = "비밀번호를 입력해 주세요.")
		@Size(max = 200, message = "비밀번호는 200자 이하로 입력해 주세요.")
		String password) {

	/** 로그에 비밀번호가 찍히지 않게 */
	@Override
	public String toString() {
		return "LoginRequest[username=" + username + ", password=****]";
	}
}
