package com.akin.portfolio.domain.track;

import java.security.SecureRandom;
import java.time.LocalDate;
import java.util.Base64;
import org.springframework.stereotype.Component;

/**
 * 그날의 salt 꺼내기 (3-5 "salt") — 그날 처음 기록할 때 무작위 32바이트를 만들어 daily_salt에 저장하고,
 * 그 김에 지난 날짜 salt를 지운다(서버가 새벽 정리 시각에 자고 있어도 지난 salt가 남지 않게).
 * 같은 날은 메모리에 들고 있어 DB를 다시 읽지 않는다. synchronized — 같은 날 salt가 두 번 만들어지지 않게 (서버 1대).
 */
@Component
public class DailySaltStore {

	private static final int SALT_BYTES = 32;

	private final DailySaltRepository repository;
	private final SecureRandom random = new SecureRandom();
	private LocalDate cachedDay;
	private String cachedSalt;

	public DailySaltStore(DailySaltRepository repository) {
		this.repository = repository;
	}

	public synchronized String saltFor(LocalDate day) {
		if (day.equals(cachedDay)) {
			return cachedSalt;
		}
		String salt = repository.findById(day).map(DailySalt::getSalt).orElseGet(() -> create(day));
		cachedDay = day;
		cachedSalt = salt;
		return salt;
	}

	private String create(LocalDate day) {
		byte[] bytes = new byte[SALT_BYTES];
		random.nextBytes(bytes);
		String salt = Base64.getEncoder().encodeToString(bytes); // 44자
		repository.save(new DailySalt(day, salt));
		repository.deleteBefore(day);
		return salt;
	}
}
