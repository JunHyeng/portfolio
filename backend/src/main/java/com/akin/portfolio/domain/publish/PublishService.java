package com.akin.portfolio.domain.publish;

import com.akin.portfolio.domain.publish.dto.PublishResponse;
import com.akin.portfolio.global.error.BusinessException;
import com.akin.portfolio.global.error.ErrorCode;
import java.time.Clock;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.Optional;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestClientResponseException;

/**
 * 사이트 반영 (1-8 "저장과 반영 분리", 3-9) — Deploy Hook을 부르고 결과를 publish_log에 남긴다.
 * - 1분 제한: 마지막으로 Vercel이 받아 준 요청(REQUESTED) 뒤 1분 안이면 429. 실패한 요청은 세지 않음
 * - 기록은 DB에 두어 서버를 다시 켜도 제한이 이어진다
 * - 메서드 전체를 트랜잭션으로 묶지 않는다: 실패 기록을 남긴 뒤 예외를 던져도 그 기록이 되돌려지지 않게,
 *   그리고 Vercel 응답(최대 10초)을 기다리는 동안 DB 연결을 붙잡지 않게
 */
@Service
public class PublishService {

	static final Duration MIN_INTERVAL = Duration.ofMinutes(1);

	private static final Logger log = LoggerFactory.getLogger(PublishService.class);

	private final PublishLogRepository publishLogRepository;
	private final DeployHook deployHook;
	private final Clock clock;

	@Autowired
	public PublishService(PublishLogRepository publishLogRepository, DeployHook deployHook) {
		this(publishLogRepository, deployHook, Clock.systemDefaultZone());
	}

	/** 테스트에서 시각을 움직일 때 */
	PublishService(PublishLogRepository publishLogRepository, DeployHook deployHook, Clock clock) {
		this.publishLogRepository = publishLogRepository;
		this.deployHook = deployHook;
		this.clock = clock;
	}

	/** synchronized — 버튼을 두 번 빠르게 눌러도 1분 검사와 호출이 겹치지 않게 (서버 1대) */
	public synchronized PublishResponse publish() {
		LocalDateTime now = LocalDateTime.now(clock);
		throwIfTooSoon(now);

		try {
			deployHook.trigger();
		} catch (RuntimeException e) {
			// 훅 주소가 예외 메시지에 들어 있을 수 있어 메시지는 남기지 않는다 (주소는 비밀값)
			log.warn("사이트 반영 요청 실패: {}{}", e.getClass().getSimpleName(),
					e instanceof RestClientResponseException response ? " (HTTP " + response.getStatusCode().value() + ")" : "");
			publishLogRepository.save(new PublishLog(PublishStatus.FAILED, now));
			throw new BusinessException(ErrorCode.PUBLISH_FAILED);
		}
		return PublishResponse.from(publishLogRepository.save(new PublishLog(PublishStatus.REQUESTED, now)));
	}

	@Transactional(readOnly = true)
	public Optional<PublishResponse> latest() {
		return publishLogRepository.findFirstByOrderByRequestedAtDescIdDesc().map(PublishResponse::from);
	}

	private void throwIfTooSoon(LocalDateTime now) {
		publishLogRepository.findFirstByStatusOrderByRequestedAtDescIdDesc(PublishStatus.REQUESTED)
				.map(last -> Duration.between(now, last.getRequestedAt().plus(MIN_INTERVAL)))
				.filter(remaining -> remaining.isPositive())
				.ifPresent(remaining -> {
					long seconds = Math.max(1, (remaining.toMillis() + 999) / 1000); // 올림
					throw new BusinessException(ErrorCode.PUBLISH_TOO_SOON,
							"방금 반영을 요청했습니다. " + seconds + "초 뒤에 다시 눌러 주세요.");
				});
	}
}
