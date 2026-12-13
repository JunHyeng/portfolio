package com.akin.portfolio.domain.career;

/** 경력을 만들거나 고칠 때 넣는 값 묶음 (검증은 CareerSaveRequest) */
public record CareerContent(String company, String role, String period, String description) {
}
