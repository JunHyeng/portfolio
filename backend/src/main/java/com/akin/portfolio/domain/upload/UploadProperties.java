package com.akin.portfolio.domain.upload;

import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * 업로드 설정 — application-*.yml의 {@code app.upload}.
 *
 * @param storage       cloudinary(운영) 또는 local(dev 기본)
 * @param cloudinaryUrl Cloudinary 접속 정보 {@code cloudinary://키:비밀@클라우드이름} — 환경변수 CLOUDINARY_URL
 * @param localDir      local일 때 파일을 둘 폴더
 */
@ConfigurationProperties(prefix = "app.upload")
public record UploadProperties(String storage, String cloudinaryUrl, String localDir) {
}
