package com.akin.portfolio.domain.upload;

import com.cloudinary.Cloudinary;
import com.cloudinary.Transformation;
import java.io.IOException;
import java.util.HashMap;
import java.util.Map;

/**
 * Cloudinary에 저장 (운영). 무료 서버(Render)는 재시작하면 디스크 파일이 사라져서 외부 저장소를 쓴다 (3-1).
 * - 이미지: Cloudinary가 받으면서 바로 가로 1600px 이하·webp로 바꿔 저장한다(업로드 변환). 원본은 남지 않아 용량이 줄어든다
 * - 이력서: raw 파일로 저장. 무료 계정은 PDF 전달을 기본으로 막아 두는데 raw로 저장해도 막힌다 →
 *   Cloudinary 콘솔 Settings → Security → "Allow delivery of PDF and ZIP files"를 켜야 열린다 (docs 3-7, 9-2)
 */
public class CloudinaryFileStorage implements FileStorage {

	static final int IMAGE_MAX_WIDTH = 1600;
	static final String IMAGE_FOLDER = "portfolio/images";
	static final String RESUME_FOLDER = "portfolio/resumes";

	private final Cloudinary cloudinary;

	public CloudinaryFileStorage(String cloudinaryUrl) {
		this(createClient(cloudinaryUrl));
	}

	/** 테스트에서 가짜 Cloudinary를 넣을 때 */
	CloudinaryFileStorage(Cloudinary cloudinary) {
		this.cloudinary = cloudinary;
	}

	private static Cloudinary createClient(String url) {
		if (url == null || !url.startsWith("cloudinary://")) {
			// 값 자체는 비밀이라 메시지에 넣지 않는다
			throw new IllegalArgumentException(
					"app.upload.cloudinary-url(CLOUDINARY_URL)이 비었거나 cloudinary:// 형식이 아닙니다.");
		}
		Cloudinary client = new Cloudinary(url);
		client.config.secure = true; // https 주소로 받기
		return client;
	}

	@Override
	public String store(FileKind kind, FileKind.Format format, String name, byte[] bytes) throws IOException {
		Map<String, Object> options = new HashMap<>();
		options.put("overwrite", false);
		if (kind == FileKind.IMAGE) {
			options.put("resource_type", "image");
			options.put("folder", IMAGE_FOLDER);
			options.put("public_id", name);
			options.put("format", "webp");
			options.put("transformation", new Transformation<>().width(IMAGE_MAX_WIDTH).crop("limit"));
		} else {
			options.put("resource_type", "raw");
			options.put("folder", RESUME_FOLDER);
			options.put("public_id", name + "." + format.extension()); // raw는 이름에 확장자가 있어야 주소에 붙음
		}
		Map<?, ?> result = cloudinary.uploader().upload(bytes, options);
		Object url = result.get("secure_url");
		if (url == null) {
			throw new IOException("Cloudinary 응답에 secure_url이 없습니다.");
		}
		return url.toString();
	}
}
