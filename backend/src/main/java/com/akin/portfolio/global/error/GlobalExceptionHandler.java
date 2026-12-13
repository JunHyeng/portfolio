package com.akin.portfolio.global.error;

import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.HttpMediaTypeNotSupportedException;
import org.springframework.web.HttpRequestMethodNotSupportedException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.HandlerMethodValidationException;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import org.springframework.web.multipart.MultipartException;
import org.springframework.web.servlet.resource.NoResourceFoundException;

/**
 * 컨트롤러에서 나온 예외를 모두 같은 모양의 JSON({@link ErrorResponse})으로 바꾼다.
 * 서버 내부 오류(500)는 자세한 내용을 응답에 담지 않고 로그에만 남긴다 (내부 정보 노출 방지).
 */
@RestControllerAdvice
public class GlobalExceptionHandler {

	private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

	/** 서비스가 일부러 던진 예외 — ErrorCode의 상태 그대로 */
	@ExceptionHandler(BusinessException.class)
	public ResponseEntity<ErrorResponse> handleBusiness(BusinessException e) {
		return respond(ErrorResponse.of(e.getErrorCode(), e.getMessage()));
	}

	/** @Valid 요청 본문 검증 실패 — 필드별 메시지를 errors에 */
	@ExceptionHandler(MethodArgumentNotValidException.class)
	public ResponseEntity<ErrorResponse> handleBodyValidation(MethodArgumentNotValidException e) {
		List<ErrorResponse.FieldError> errors = e.getBindingResult().getFieldErrors().stream()
				.map(error -> new ErrorResponse.FieldError(error.getField(), error.getDefaultMessage()))
				.toList();
		return respond(ErrorResponse.of(ErrorCode.INVALID_INPUT, errors));
	}

	/** 주소 변수·쿼리 값 검증 실패 (예: @Min이 붙은 @RequestParam) */
	@ExceptionHandler(HandlerMethodValidationException.class)
	public ResponseEntity<ErrorResponse> handleParameterValidation(HandlerMethodValidationException e) {
		List<ErrorResponse.FieldError> errors = e.getParameterValidationResults().stream()
				.flatMap(result -> result.getResolvableErrors().stream()
						.map(error -> new ErrorResponse.FieldError(
								result.getMethodParameter().getParameterName(), error.getDefaultMessage())))
				.toList();
		return respond(ErrorResponse.of(ErrorCode.INVALID_INPUT, errors));
	}

	/** 숫자 자리에 글자가 오는 등 값의 형식이 틀림, 필수 쿼리 값이 빠짐 */
	@ExceptionHandler({MethodArgumentTypeMismatchException.class, MissingServletRequestParameterException.class})
	public ResponseEntity<ErrorResponse> handleBadParameter(Exception e) {
		return respond(ErrorResponse.of(ErrorCode.INVALID_INPUT));
	}

	/** 본문이 JSON이 아니거나 형식이 깨짐 */
	@ExceptionHandler(HttpMessageNotReadableException.class)
	public ResponseEntity<ErrorResponse> handleUnreadable(HttpMessageNotReadableException e) {
		return respond(ErrorResponse.of(ErrorCode.INVALID_JSON));
	}

	/** 없는 주소 */
	@ExceptionHandler(NoResourceFoundException.class)
	public ResponseEntity<ErrorResponse> handleNoResource(NoResourceFoundException e) {
		return respond(ErrorResponse.of(ErrorCode.NOT_FOUND));
	}

	/** 주소는 있는데 GET/POST 같은 요청 방식이 다름 */
	@ExceptionHandler(HttpRequestMethodNotSupportedException.class)
	public ResponseEntity<ErrorResponse> handleMethod(HttpRequestMethodNotSupportedException e) {
		return respond(ErrorResponse.of(ErrorCode.METHOD_NOT_ALLOWED));
	}

	/** 요청 형식(Content-Type)이 다름 — 예: 업로드 주소에 JSON을 보냄 */
	@ExceptionHandler(HttpMediaTypeNotSupportedException.class)
	public ResponseEntity<ErrorResponse> handleMediaType(HttpMediaTypeNotSupportedException e) {
		return respond(ErrorResponse.of(ErrorCode.UNSUPPORTED_MEDIA_TYPE));
	}

	/** 업로드 파일이 서버 한도(spring.servlet.multipart.max-file-size)를 넘음 */
	@ExceptionHandler(MaxUploadSizeExceededException.class)
	public ResponseEntity<ErrorResponse> handleUploadSize(MaxUploadSizeExceededException e) {
		return respond(ErrorResponse.of(ErrorCode.FILE_TOO_LARGE));
	}

	/** 업로드 요청이 깨짐 (multipart 형식이 아님 등) */
	@ExceptionHandler(MultipartException.class)
	public ResponseEntity<ErrorResponse> handleMultipart(MultipartException e) {
		return respond(ErrorResponse.of(ErrorCode.INVALID_FILE));
	}

	/** 그 밖의 예상 못 한 오류 — 응답엔 일반 문구만, 원인은 로그에 */
	@ExceptionHandler(Exception.class)
	public ResponseEntity<ErrorResponse> handleUnexpected(Exception e) {
		log.error("처리되지 않은 예외", e);
		return respond(ErrorResponse.of(ErrorCode.INTERNAL_ERROR));
	}

	private ResponseEntity<ErrorResponse> respond(ErrorResponse body) {
		return ResponseEntity.status(body.status()).body(body);
	}
}
