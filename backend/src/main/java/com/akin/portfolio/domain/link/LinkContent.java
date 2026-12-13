package com.akin.portfolio.domain.link;

/** 링크를 만들거나 고칠 때 넣는 값 묶음 (검증은 LinkSaveRequest) */
public record LinkContent(String label, String url) {
}
