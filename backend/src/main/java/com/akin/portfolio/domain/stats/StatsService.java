package com.akin.portfolio.domain.stats;

import com.akin.portfolio.domain.project.Project;
import com.akin.portfolio.domain.project.ProjectRepository;
import com.akin.portfolio.domain.stats.dto.StatsResponse;
import com.akin.portfolio.domain.track.Device;
import com.akin.portfolio.global.error.BusinessException;
import com.akin.portfolio.global.error.ErrorCode;
import java.time.Clock;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeParseException;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Limit;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * 방문 통계 (3-9 "GET /api/admin/stats", 1-8 "방문 통계").
 * 기간은 날짜 단위로 from·to 둘 다 포함, 서버 시간대(한국) 기준 — from 0시 이상 ~ (to 다음 날) 0시 미만.
 */
@Service
@Transactional(readOnly = true)
public class StatsService {

	/** 기간을 안 주면 오늘까지 30일 */
	static final int DEFAULT_DAYS = 30;
	/** 한 번에 볼 수 있는 가장 긴 기간 (윤년 1년) */
	static final int MAX_DAYS = 366;
	/** 유입 경로·많이 본 페이지는 많은 순 10개까지 */
	static final int TOP_LIMIT = 10;

	private final PageViewStatsRepository statsRepository;
	private final ProjectRepository projectRepository;
	private final Clock clock;

	@Autowired
	public StatsService(PageViewStatsRepository statsRepository, ProjectRepository projectRepository) {
		this(statsRepository, projectRepository, Clock.systemDefaultZone());
	}

	/** 테스트에서 "오늘"을 정할 때 */
	StatsService(PageViewStatsRepository statsRepository, ProjectRepository projectRepository, Clock clock) {
		this.statsRepository = statsRepository;
		this.projectRepository = projectRepository;
		this.clock = clock;
	}

	/**
	 * @param fromText {@code YYYY-MM-DD} 또는 null
	 * @param toText   {@code YYYY-MM-DD} 또는 null
	 */
	public StatsResponse getStats(String fromText, String toText) {
		Range range = range(fromText, toText);
		LocalDateTime start = range.from().atStartOfDay();
		LocalDateTime end = range.to().plusDays(1).atStartOfDay();

		List<StatsResponse.Daily> daily = daily(range, statsRepository.countDaily(start, end));
		StatsResponse.Totals totals = new StatsResponse.Totals(
				daily.stream().mapToLong(StatsResponse.Daily::visits).sum(),
				daily.stream().mapToLong(StatsResponse.Daily::views).sum(),
				daily.stream().mapToLong(StatsResponse.Daily::visitors).sum());

		return new StatsResponse(range.from(), range.to(), totals, daily,
				projects(statsRepository.countProjects(start, end)),
				statsRepository.countReferrers(start, end, Limit.of(TOP_LIMIT)).stream()
						.map(row -> new StatsResponse.Referrer(row.key(), row.count()))
						.toList(),
				devices(statsRepository.countDevices(start, end)),
				statsRepository.countPages(start, end, Limit.of(TOP_LIMIT)).stream()
						.map(row -> new StatsResponse.PageViews(row.path(), row.views()))
						.toList(),
				refs(statsRepository.countRefs(start, end), statsRepository.countRefPages(start, end)));
	}

	record Range(LocalDate from, LocalDate to) {
	}

	/** 둘 다 없으면 오늘까지 30일, 하나만 있으면 다른 쪽을 30일로 채움. 형식·순서·길이가 틀리면 400 INVALID_RANGE */
	Range range(String fromText, String toText) {
		LocalDate from = parse(fromText, "from");
		LocalDate to = parse(toText, "to");
		if (to == null) {
			to = from == null ? LocalDate.now(clock) : from.plusDays(DEFAULT_DAYS - 1);
		}
		if (from == null) {
			from = to.minusDays(DEFAULT_DAYS - 1);
		}
		if (from.isAfter(to)) {
			throw new BusinessException(ErrorCode.INVALID_RANGE, "시작일(from)이 끝 날(to)보다 늦습니다.");
		}
		if (ChronoUnit.DAYS.between(from, to) + 1 > MAX_DAYS) {
			throw new BusinessException(ErrorCode.INVALID_RANGE, "기간은 " + MAX_DAYS + "일까지 볼 수 있습니다.");
		}
		return new Range(from, to);
	}

	private static LocalDate parse(String text, String name) {
		if (text == null || text.isBlank()) {
			return null;
		}
		try {
			return LocalDate.parse(text.trim()); // YYYY-MM-DD 만
		} catch (DateTimeParseException e) {
			throw new BusinessException(ErrorCode.INVALID_RANGE, name + "는 YYYY-MM-DD 형식이어야 합니다.");
		}
	}

	/** 기간의 모든 날짜를 빠짐없이 — 기록이 없는 날은 0 */
	private static List<StatsResponse.Daily> daily(Range range, List<DailyRow> rows) {
		Map<LocalDate, DailyRow> byDate = rows.stream()
				.collect(Collectors.toMap(DailyRow::date, Function.identity()));
		List<StatsResponse.Daily> daily = new ArrayList<>();
		for (LocalDate date = range.from(); !date.isAfter(range.to()); date = date.plusDays(1)) {
			DailyRow row = byDate.get(date);
			daily.add(row == null
					? new StatsResponse.Daily(date, 0, 0, 0)
					: new StatsResponse.Daily(date, row.visits(), row.views(), row.visitors()));
		}
		return daily;
	}

	/** 지금 있는 프로젝트는 제목을 붙이고, 지운 프로젝트는 title null */
	private List<StatsResponse.ProjectViews> projects(List<KeyCountRow> rows) {
		if (rows.isEmpty()) {
			return List.of();
		}
		Map<String, String> titles = projectRepository.findBySlugIn(rows.stream().map(KeyCountRow::key).toList())
				.stream()
				.collect(Collectors.toMap(Project::getSlug, Project::getTitle));
		return rows.stream()
				.map(row -> new StatsResponse.ProjectViews(row.key(), titles.get(row.key()), row.count()))
				.toList();
	}

	/** 세 기기 모두 (없으면 0), DESKTOP·MOBILE·TABLET 순 */
	private static Map<Device, Long> devices(List<DeviceRow> rows) {
		Map<Device, Long> devices = new EnumMap<>(Device.class);
		for (Device device : Device.values()) {
			devices.put(device, 0L);
		}
		rows.forEach(row -> devices.put(row.device(), row.views()));
		return devices;
	}

	/** ref마다 본 페이지를 붙인다. ref는 방문 많은 순 → 조회 많은 순 → 이름 순, 페이지는 조회 많은 순 → 경로 순 */
	private static List<StatsResponse.Ref> refs(List<RefRow> refs, List<RefPageRow> pages) {
		Map<String, List<StatsResponse.RefPage>> pagesByTag = pages.stream()
				.sorted(Comparator.comparing(RefPageRow::views).reversed().thenComparing(RefPageRow::path))
				.collect(Collectors.groupingBy(RefPageRow::tag,
						Collectors.mapping(row -> new StatsResponse.RefPage(row.path(), row.views()),
								Collectors.toList())));
		return refs.stream()
				.sorted(Comparator.comparing(RefRow::visits).reversed()
						.thenComparing(Comparator.comparing(RefRow::views).reversed())
						.thenComparing(RefRow::tag))
				.map(row -> new StatsResponse.Ref(row.tag(), row.visits(), row.views(), row.firstViewedAt(),
						row.lastViewedAt(), pagesByTag.getOrDefault(row.tag(), List.of())))
				.toList();
	}
}
