package com.akin.portfolio.domain.skill;

import com.akin.portfolio.domain.skill.dto.SkillResponse;
import com.akin.portfolio.global.common.SortOrders;
import com.akin.portfolio.global.error.BusinessException;
import com.akin.portfolio.global.error.ErrorCode;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** 관리자 기술 (3-9): 목록·생성·수정·삭제·순서 변경. 경력과 같은 패턴 */
@Service
@Transactional(readOnly = true)
public class SkillService {

	private final SkillRepository skillRepository;

	public SkillService(SkillRepository skillRepository) {
		this.skillRepository = skillRepository;
	}

	public List<SkillResponse> findAll() {
		return skillRepository.findAllByOrderBySortOrderAsc().stream().map(SkillResponse::from).toList();
	}

	/** 생성 — 맨 뒤에 붙는다 */
	@Transactional
	public SkillResponse create(SkillContent content) {
		int lastOrder = skillRepository.findMaxSortOrder();
		return SkillResponse.from(skillRepository.save(new Skill(content, lastOrder + 1)));
	}

	/** 수정 — 순서는 그대로 */
	@Transactional
	public SkillResponse update(Long id, SkillContent content) {
		Skill skill = getSkill(id);
		skill.update(content);
		skillRepository.flush(); // 응답에 새 수정 시각이 담기게
		return SkillResponse.from(skill);
	}

	/** 삭제 — 남은 순서를 1부터 다시 */
	@Transactional
	public void delete(Long id) {
		skillRepository.delete(getSkill(id));
		skillRepository.flush();
		SortOrders.renumber(skillRepository.findAllByOrderBySortOrderAsc());
	}

	/** 순서 변경 — 전체 id를 새 순서대로 (아니면 400) */
	@Transactional
	public List<SkillResponse> reorder(List<Long> ids) {
		List<Skill> ordered = SortOrders.reorder(skillRepository.findAll(), ids);
		skillRepository.flush();
		return ordered.stream().map(SkillResponse::from).toList();
	}

	private Skill getSkill(Long id) {
		return skillRepository.findById(id).orElseThrow(() -> new BusinessException(ErrorCode.SKILL_NOT_FOUND));
	}
}
