package com.akin.portfolio.domain.track;

import com.akin.portfolio.global.config.CorsProperties;
import com.akin.portfolio.global.error.BusinessException;
import com.akin.portfolio.global.error.ErrorCode;
import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Clock;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.HexFormat;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Collectors;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

/**
 * 방문 기록 (3-9 "POST /api/public/track", 3-5 "방문 기록").
 * 순서: 본문 검사(틀리면 400) → 제외(꺼짐·봇·빈 UA는 저장 안 함) → 방문자 해시 → 속도 제한(429) → 저장.
 * IP·User-Agent 원본은 해시 계산에만 쓰고 저장·로그하지 않는다.
 */
@Service
public class TrackService {

	/** 보관 기간 — 이보다 오래된 page_view 행은 매일 지운다 */
	static final int RETENTION_DAYS = 365;

	private static final Logger log = LoggerFactory.getLogger(TrackService.class);

	private final PageViewRepository pageViewRepository;
	private final DailySaltRepository dailySaltRepository;
	private final DailySaltStore saltStore;
	private final TrackRateLimiter rateLimiter;
	private final TrackProperties properties;
	private final Set<String> siteHosts;
	private final JsonMapper jsonMapper;
	private final Clock clock;

	@Autowired
	public TrackService(PageViewRepository pageViewRepository, DailySaltRepository dailySaltRepository,
			DailySaltStore saltStore, TrackRateLimiter rateLimiter, TrackProperties properties,
			CorsProperties corsProperties, JsonMapper jsonMapper) {
		this(pageViewRepository, dailySaltRepository, saltStore, rateLimiter, properties, corsProperties, jsonMapper,
				Clock.systemDefaultZone());
	}

	/** 테스트에서 시각을 움직일 때 */
	TrackService(PageViewRepository pageViewRepository, DailySaltRepository dailySaltRepository,
			DailySaltStore saltStore, TrackRateLimiter rateLimiter, TrackProperties properties,
			CorsProperties corsProperties, JsonMapper jsonMapper, Clock clock) {
		this.pageViewRepository = pageViewRepository;
		this.dailySaltRepository = dailySaltRepository;
		this.saltStore = saltStore;
		this.rateLimiter = rateLimiter;
		this.properties = properties;
		this.siteHosts = siteHosts(corsProperties);
		this.jsonMapper = jsonMapper;
		this.clock = clock;
	}

	/**
	 * 기록 1건. 저장했으면 true, 제외했으면 false (응답은 둘 다 204 — 봇이 제외된 걸 알 수 없게)
	 *
	 * @param body      요청 본문 (JSON 글자)
	 * @param clientIp  방문자 IP — 해시에만
	 * @param userAgent 방문자 User-Agent — 봇 판단·기기·해시에만
	 */
	public boolean track(String body, String clientIp, String userAgent) {
		Input input = parse(body);
		TrackRules.SitePath sitePath = TrackRules.sitePath(input.path())
				.orElseThrow(() -> invalid("path는 사이트에 있는 경로여야 합니다."));

		if (!properties.enabled() || TrackRules.isExcludedAgent(userAgent)) {
			return false;
		}

		LocalDateTime now = LocalDateTime.now(clock);
		String visitorHash = visitorHash(clientIp, userAgent, saltStore.saltFor(now.toLocalDate()));
		if (!rateLimiter.tryAcquire(visitorHash)) {
			throw new BusinessException(ErrorCode.TRACK_TOO_MANY);
		}

		pageViewRepository.save(new PageView(now, sitePath.path(), sitePath.projectSlug(),
				TrackRules.referrerHost(input.referrer(), siteHosts), TrackRules.refTag(input.ref()),
				TrackRules.device(userAgent), input.entry(), visitorHash));
		return true;
	}

	/**
	 * 보관 기간(365일)이 지난 기록과 지난 날짜 salt를 지운다 — PageViewCleanupJob이 매일·서버가 켜질 때 부른다.
	 * 기준은 날짜 단위: 오늘이 2026-12-14면 2025-12-14 0시 전 행을 지움
	 */
	public void deleteExpired() {
		LocalDate today = LocalDate.now(clock);
		int views = pageViewRepository.deleteViewedBefore(today.minusDays(RETENTION_DAYS).atStartOfDay());
		int salts = dailySaltRepository.deleteBefore(today);
		log.info("방문 기록 정리: 지난 기록 {}행, 지난 salt {}행 삭제", views, salts);
	}

	/** SHA-256(IP + UA + 그날 salt) 16진수 64자. 구분 문자를 넣어 "ab"+"c"와 "a"+"bc"가 같아지지 않게 */
	static String visitorHash(String clientIp, String userAgent, String salt) {
		String source = Objects.toString(clientIp, "") + '\n' + Objects.toString(userAgent, "") + '\n' + salt;
		try {
			byte[] digest = MessageDigest.getInstance("SHA-256").digest(source.getBytes(StandardCharsets.UTF_8));
			return HexFormat.of().formatHex(digest);
		} catch (NoSuchAlgorithmException e) {
			throw new IllegalStateException("SHA-256을 쓸 수 없습니다.", e); // 모든 JVM에 있어야 하는 알고리즘
		}
	}

	/** 본문에서 꺼낸 값 (아직 다듬기 전) */
	private record Input(String path, String referrer, String ref, boolean entry) {
	}

	/** JSON 객체여야 하고, path는 글자, referrer·ref는 글자 또는 없음, entry는 참/거짓 또는 없음. 모르는 칸은 무시 */
	private Input parse(String body) {
		JsonNode root;
		try {
			root = jsonMapper.readTree(body == null ? "" : body);
		} catch (JacksonException e) {
			throw invalid("본문이 JSON이 아닙니다.");
		}
		if (root == null || !root.isObject()) {
			throw invalid("본문은 JSON 객체여야 합니다.");
		}
		String path = text(root, "path");
		if (path == null) {
			throw invalid("path가 필요합니다.");
		}
		JsonNode entry = root.get("entry");
		if (entry != null && !entry.isNull() && !entry.isBoolean()) {
			throw invalid("entry는 true 또는 false여야 합니다.");
		}
		return new Input(path, text(root, "referrer"), text(root, "ref"), entry != null && entry.asBoolean());
	}

	private static String text(JsonNode root, String field) {
		JsonNode node = root.get(field);
		if (node == null || node.isNull()) {
			return null;
		}
		if (!node.isString()) {
			throw invalid(field + "는 글자여야 합니다.");
		}
		return node.stringValue();
	}

	private static BusinessException invalid(String message) {
		return new BusinessException(ErrorCode.INVALID_TRACK, message);
	}

	/** 허용 출처(사이트 주소)의 호스트 — 이 호스트에서 온 referrer는 "같은 사이트 안 이동"이라 저장하지 않는다 */
	private static Set<String> siteHosts(CorsProperties corsProperties) {
		return corsProperties.allowedOrigins().stream()
				.map(origin -> {
					try {
						return TrackRules.normalizeHost(URI.create(origin.trim()).getHost());
					} catch (IllegalArgumentException e) {
						return null;
					}
				})
				.filter(Objects::nonNull)
				.collect(Collectors.toUnmodifiableSet());
	}
}
