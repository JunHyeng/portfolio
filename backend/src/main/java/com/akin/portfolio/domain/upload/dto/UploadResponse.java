package com.akin.portfolio.domain.upload.dto;

/** 업로드 결과 — {@code { "url": "https://res.cloudinary.com/..." }}. 이 주소를 프로필·프로젝트 저장 때 넣는다 */
public record UploadResponse(String url) {
}
