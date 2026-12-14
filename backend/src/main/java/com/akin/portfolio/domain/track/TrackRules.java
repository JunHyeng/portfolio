package com.akin.portfolio.domain.track;

import java.net.URI;
import java.net.URISyntaxException;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * 방문 기록 값 규칙 (3-9 "POST /api/public/track") — 상태 없는 함수만. 저장할 모양으로 다듬거나, 받지 않을 값을 가린다.
 */
final class TrackRules {

	static final int PATH_MAX = 200;
	static final int SLUG_MAX = 100;
	static final int HOST_MAX = 200;

	/** 사이트에 있는 경로 모양만: /, /about, /projects, /contact */
	private static final Pattern SITE_PATH = Pattern.compile("^/(?:about|projects|contact)?$");
	/** /projects/{slug} — slug 규칙은 프로젝트 저장과 같음 (영문 소문자·숫자를 하이픈 하나로) */
	private static final Pattern PROJECT_PATH = Pattern.compile("^/projects/([a-z0-9]+(?:-[a-z0-9]+)*)$");
	private static final Pattern REF_TAG = Pattern.compile("^[a-z0-9-]{1,50}$");

	/**
	 * 봇·미리보기·자동 도구로 보는 User-Agent 조각 (소문자로 비교).
	 * 검색 로봇(bot·crawl·spider·slurp), 링크 미리보기(preview·facebookexternalhit·embedly 등),
	 * 헤드리스 브라우저·성능 검사(headless·lighthouse), 명령줄·라이브러리(curl·wget·python 등), 감시 도구
	 */
	private static final List<String> BOT_MARKERS = List.of(
			"bot", "crawl", "spider", "slurp", "preview", "facebookexternalhit", "embedly", "vkshare",
			"whatsapp", "headless", "lighthouse", "pagespeed", "phantomjs", "selenium", "puppeteer", "playwright",
			"curl", "wget", "python", "java/", "go-http-client", "okhttp", "axios", "node-fetch", "httpclient",
			"libwww", "scrapy", "postman", "insomnia", "pingdom", "uptime", "monitor", "statuscake");

	private TrackRules() {
	}

	/** 사이트 경로 + 프로젝트 slug(프로젝트 상세일 때만) */
	record SitePath(String path, String projectSlug) {
	}

	/** {@code ?}·{@code #} 뒤를 떼고 사이트 경로 모양이면 그 경로, 아니면 빈 값 (/admin… 포함) */
	static Optional<SitePath> sitePath(String raw) {
		if (raw == null) {
			return Optional.empty();
		}
		String path = cutAt(cutAt(raw.trim(), '#'), '?');
		if (path.isEmpty() || path.length() > PATH_MAX) {
			return Optional.empty();
		}
		if (SITE_PATH.matcher(path).matches()) {
			return Optional.of(new SitePath(path, null));
		}
		Matcher project = PROJECT_PATH.matcher(path);
		if (project.matches() && project.group(1).length() <= SLUG_MAX) {
			return Optional.of(new SitePath(path, project.group(1)));
		}
		return Optional.empty();
	}

	/**
	 * 들어온 곳의 도메인만 (www. 뗌, 소문자). 같은 사이트(허용 출처와 같은 호스트)·형식 틀림·http(s) 아님은 null.
	 * 경로·검색어는 저장하지 않는다.
	 */
	static String referrerHost(String referrer, Set<String> siteHosts) {
		if (referrer == null || referrer.isBlank()) {
			return null;
		}
		try {
			URI uri = new URI(referrer.trim());
			String scheme = uri.getScheme();
			if (scheme == null || !(scheme.equalsIgnoreCase("http") || scheme.equalsIgnoreCase("https"))) {
				return null;
			}
			String host = normalizeHost(uri.getHost());
			if (host == null || host.length() > HOST_MAX || siteHosts.contains(host)) {
				return null;
			}
			return host;
		} catch (URISyntaxException e) {
			return null;
		}
	}

	/** 소문자로 바꾼 뒤 영문 소문자·숫자·하이픈 1~50자만. 아니면 null (오류로 보지 않음) */
	static String refTag(String ref) {
		if (ref == null) {
			return null;
		}
		String tag = ref.trim().toLowerCase(Locale.ROOT);
		return REF_TAG.matcher(tag).matches() ? tag : null;
	}

	/** User-Agent가 비었거나 봇 목록에 걸리면 true → 저장하지 않음 */
	static boolean isExcludedAgent(String userAgent) {
		if (userAgent == null || userAgent.isBlank()) {
			return true;
		}
		String ua = userAgent.toLowerCase(Locale.ROOT);
		return BOT_MARKERS.stream().anyMatch(ua::contains);
	}

	/**
	 * User-Agent로 기기 구분. 태블릿을 먼저 본다(안드로이드 태블릿은 "Mobile"이 없음).
	 * iPadOS 13+는 Mac처럼 보내므로 DESKTOP으로 셈 — 대략적인 비율용이라 괜찮음
	 */
	static Device device(String userAgent) {
		String ua = userAgent == null ? "" : userAgent.toLowerCase(Locale.ROOT);
		boolean android = ua.contains("android");
		if (ua.contains("ipad") || ua.contains("tablet") || ua.contains("kindle") || ua.contains("silk/")
				|| (android && !ua.contains("mobile"))) {
			return Device.TABLET;
		}
		if (ua.contains("mobi") || ua.contains("iphone") || ua.contains("ipod") || android
				|| ua.contains("windows phone")) {
			return Device.MOBILE;
		}
		return Device.DESKTOP;
	}

	/** 소문자 + 앞의 www. 를 뗀 호스트. 없으면 null */
	static String normalizeHost(String host) {
		if (host == null || host.isBlank()) {
			return null;
		}
		String lower = host.toLowerCase(Locale.ROOT);
		return lower.startsWith("www.") ? lower.substring(4) : lower;
	}

	private static String cutAt(String value, char mark) {
		int index = value.indexOf(mark);
		return index < 0 ? value : value.substring(0, index);
	}
}
