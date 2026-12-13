package com.akin.portfolio.domain.upload;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.net.URI;
import java.util.Arrays;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.test.context.support.WithAnonymousUser;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;
import tools.jackson.databind.json.JsonMapper;

/** T11-2 — 업로드 API. dev 설정 그대로 local 저장소(테스트용 임시 폴더)를 쓴다 */
@SpringBootTest(properties = "app.upload.local-dir=${java.io.tmpdir}/akin-portfolio-upload-test")
@AutoConfigureMockMvc
@WithMockUser
class UploadControllerTest {

	private static final String IMAGE = "/api/admin/uploads/image";
	private static final String RESUME = "/api/admin/uploads/resume";

	@Autowired
	private MockMvc mockMvc;

	@Autowired
	private JsonMapper jsonMapper;

	private static MockMultipartFile file(String name, String contentType, byte[] content) {
		return new MockMultipartFile("file", name, contentType, content);
	}

	private String uploadedPath(String path, MockMultipartFile file) throws Exception {
		String body = mockMvc.perform(multipart(path).file(file))
				.andExpect(status().isCreated())
				.andReturn().getResponse().getContentAsString();
		return URI.create(jsonMapper.readTree(body).get("url").asString()).getPath();
	}

	@Test
	void 이미지를_올리면_201과_주소_그_주소에서_같은_파일() throws Exception {
		mockMvc.perform(multipart(IMAGE).file(file("me.jpg", "image/jpeg", UploadServiceTest.JPG)))
				.andExpect(status().isCreated())
				.andExpect(header().exists("Location"))
				.andExpect(jsonPath("$.url").value(org.hamcrest.Matchers.matchesPattern(
						"http://localhost/uploads/images/[0-9a-f-]{36}\\.jpg")));

		String path = uploadedPath(IMAGE, file("me.png", "image/png", UploadServiceTest.PNG));
		mockMvc.perform(get(path)).andExpect(status().isOk()).andExpect(content().bytes(UploadServiceTest.PNG));
	}

	@Test
	@WithAnonymousUser
	void 올린_파일_주소는_로그인_없이_열린다_없는_파일은_401이_아니라_404() throws Exception {
		mockMvc.perform(get("/uploads/images/none.jpg")).andExpect(status().isNotFound());
	}

	@Test
	void 이력서_PDF() throws Exception {
		String path = uploadedPath(RESUME, file("이력서.pdf", "application/pdf", UploadServiceTest.PDF));

		assertThat(path).matches("/uploads/resumes/[0-9a-f-]{36}\\.pdf");
		mockMvc.perform(get(path)).andExpect(status().isOk())
				.andExpect(content().contentType(MediaType.APPLICATION_PDF));
	}

	@Test
	void 형식이_틀리면_400_INVALID_FILE과_안내() throws Exception {
		mockMvc.perform(multipart(IMAGE).file(file("x.svg", "image/svg+xml", UploadServiceTest.SVG)))
				.andExpect(status().isBadRequest())
				.andExpect(jsonPath("$.code").value("INVALID_FILE"))
				.andExpect(jsonPath("$.message").value("jpg·png·webp 이미지만 올릴 수 있습니다."));
		mockMvc.perform(multipart(RESUME).file(file("cv.pdf", "application/pdf", UploadServiceTest.JPG)))
				.andExpect(status().isBadRequest())
				.andExpect(jsonPath("$.message").value("PDF 파일만 올릴 수 있습니다."));
	}

	@Test
	void 파일_칸이_없거나_비었으면_400() throws Exception {
		mockMvc.perform(multipart(IMAGE))
				.andExpect(status().isBadRequest())
				.andExpect(jsonPath("$.code").value("INVALID_FILE"));
		mockMvc.perform(multipart(IMAGE).file(file("a.jpg", "image/jpeg", new byte[0])))
				.andExpect(status().isBadRequest());
	}

	@Test
	void 크기가_5MB를_넘으면_413() throws Exception {
		byte[] big = Arrays.copyOf(UploadServiceTest.JPG, (int) UploadService.MAX_BYTES + 1);

		mockMvc.perform(multipart(IMAGE).file(file("big.jpg", "image/jpeg", big)))
				.andExpect(status().isContentTooLarge())
				.andExpect(jsonPath("$.code").value("FILE_TOO_LARGE"));
	}

	@Test
	void multipart가_아닌_요청은_415() throws Exception {
		mockMvc.perform(post(IMAGE).contentType(MediaType.APPLICATION_JSON).content("{\"file\":\"x\"}"))
				.andExpect(status().isUnsupportedMediaType())
				.andExpect(jsonPath("$.code").value("UNSUPPORTED_MEDIA_TYPE"));
	}

	@Test
	@WithAnonymousUser
	void 로그인_안_하면_401_저장_안_됨() throws Exception {
		mockMvc.perform(multipart(IMAGE).file(file("a.jpg", "image/jpeg", UploadServiceTest.JPG)))
				.andExpect(status().isUnauthorized());
	}

	@Test
	@WithAnonymousUser
	void 업로드_폴더에_GET_말고는_막힘() throws Exception {
		mockMvc.perform(multipart("/uploads/images/a.jpg").file(file("a.jpg", "image/jpeg", UploadServiceTest.JPG)))
				.andExpect(status().is4xxClientError());
	}
}
