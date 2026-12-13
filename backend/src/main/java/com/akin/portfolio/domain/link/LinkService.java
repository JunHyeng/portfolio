package com.akin.portfolio.domain.link;

import com.akin.portfolio.domain.link.dto.LinkResponse;
import com.akin.portfolio.global.common.SortOrders;
import com.akin.portfolio.global.error.BusinessException;
import com.akin.portfolio.global.error.ErrorCode;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** 관리자 링크 (3-9): 목록·생성·수정·삭제·순서 변경. 경력과 같은 패턴 */
@Service
@Transactional(readOnly = true)
public class LinkService {

	private final LinkRepository linkRepository;

	public LinkService(LinkRepository linkRepository) {
		this.linkRepository = linkRepository;
	}

	public List<LinkResponse> findAll() {
		return linkRepository.findAllByOrderBySortOrderAsc().stream().map(LinkResponse::from).toList();
	}

	/** 생성 — 맨 뒤에 붙는다 */
	@Transactional
	public LinkResponse create(LinkContent content) {
		int lastOrder = linkRepository.findMaxSortOrder();
		return LinkResponse.from(linkRepository.save(new Link(content, lastOrder + 1)));
	}

	/** 수정 — 순서는 그대로 */
	@Transactional
	public LinkResponse update(Long id, LinkContent content) {
		Link link = getLink(id);
		link.update(content);
		linkRepository.flush(); // 응답에 새 수정 시각이 담기게
		return LinkResponse.from(link);
	}

	/** 삭제 — 남은 순서를 1부터 다시 */
	@Transactional
	public void delete(Long id) {
		linkRepository.delete(getLink(id));
		linkRepository.flush();
		SortOrders.renumber(linkRepository.findAllByOrderBySortOrderAsc());
	}

	/** 순서 변경 — 전체 id를 새 순서대로 (아니면 400) */
	@Transactional
	public List<LinkResponse> reorder(List<Long> ids) {
		List<Link> ordered = SortOrders.reorder(linkRepository.findAll(), ids);
		linkRepository.flush();
		return ordered.stream().map(LinkResponse::from).toList();
	}

	private Link getLink(Long id) {
		return linkRepository.findById(id).orElseThrow(() -> new BusinessException(ErrorCode.LINK_NOT_FOUND));
	}
}
