package com.akin.portfolio.domain.career;

import com.akin.portfolio.domain.career.dto.CareerResponse;
import com.akin.portfolio.global.common.SortOrders;
import com.akin.portfolio.global.error.BusinessException;
import com.akin.portfolio.global.error.ErrorCode;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** 관리자 경력 (3-9): 목록·생성·수정·삭제·순서 변경. 순서 규칙은 SortOrders (프로젝트와 같음) */
@Service
@Transactional(readOnly = true)
public class CareerService {

	private final CareerRepository careerRepository;

	public CareerService(CareerRepository careerRepository) {
		this.careerRepository = careerRepository;
	}

	public List<CareerResponse> findAll() {
		return careerRepository.findAllByOrderBySortOrderAsc().stream().map(CareerResponse::from).toList();
	}

	/** 생성 — 맨 뒤에 붙는다 */
	@Transactional
	public CareerResponse create(CareerContent content) {
		int lastOrder = careerRepository.findMaxSortOrder();
		return CareerResponse.from(careerRepository.save(new Career(content, lastOrder + 1)));
	}

	/** 수정 — 순서는 그대로 */
	@Transactional
	public CareerResponse update(Long id, CareerContent content) {
		Career career = getCareer(id);
		career.update(content);
		careerRepository.flush(); // 응답에 새 수정 시각이 담기게
		return CareerResponse.from(career);
	}

	/** 삭제 — 남은 순서를 1부터 다시 */
	@Transactional
	public void delete(Long id) {
		careerRepository.delete(getCareer(id));
		careerRepository.flush();
		SortOrders.renumber(careerRepository.findAllByOrderBySortOrderAsc());
	}

	/** 순서 변경 — 전체 id를 새 순서대로 (아니면 400) */
	@Transactional
	public List<CareerResponse> reorder(List<Long> ids) {
		List<Career> ordered = SortOrders.reorder(careerRepository.findAll(), ids);
		careerRepository.flush();
		return ordered.stream().map(CareerResponse::from).toList();
	}

	private Career getCareer(Long id) {
		return careerRepository.findById(id).orElseThrow(() -> new BusinessException(ErrorCode.CAREER_NOT_FOUND));
	}
}
