package com.akin.portfolio.domain.certificate;

/** 자격증·학력을 만들거나 고칠 때 넣는 값 묶음 (검증은 CertificateSaveRequest) */
public record CertificateContent(String name, CertificateType type, String acquiredAt) {
}
