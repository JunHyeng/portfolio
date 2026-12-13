package com.akin.portfolio.domain.profile;

import com.akin.portfolio.domain.profile.dto.ProfileResponse;
import com.akin.portfolio.global.error.BusinessException;
import com.akin.portfolio.global.error.ErrorCode;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * 관리자 프로필 (3-9 "프로필: GET, PUT (1개뿐)"). 행은 V1이 만들어 두므로 조회·수정만 한다.
 * 행이 없으면 DB 초기화가 잘못된 것 → PROFILE_NOT_FOUND.
 */
@Service
@Transactional(readOnly = true)
public class ProfileService {

	private final ProfileRepository profileRepository;

	public ProfileService(ProfileRepository profileRepository) {
		this.profileRepository = profileRepository;
	}

	public ProfileResponse get() {
		return ProfileResponse.from(getProfile());
	}

	@Transactional
	public ProfileResponse update(ProfileContent content) {
		Profile profile = getProfile();
		profile.update(content);
		profileRepository.flush(); // updated_at은 DB에 반영될 때 채워지므로, 응답에 새 시각이 담기게
		return ProfileResponse.from(profile);
	}

	private Profile getProfile() {
		return profileRepository.findFirstByOrderByIdAsc()
				.orElseThrow(() -> new BusinessException(ErrorCode.PROFILE_NOT_FOUND));
	}
}
