package com.akin.portfolio.domain.link.dto;

import com.akin.portfolio.domain.link.Link;
import java.time.LocalDateTime;

/** 관리자 링크 한 줄 */
public record LinkResponse(Long id, String label, String url, int sortOrder, LocalDateTime updatedAt) {

	public static LinkResponse from(Link link) {
		return new LinkResponse(link.getId(), link.getLabel(), link.getUrl(), link.getSortOrder(), link.getUpdatedAt());
	}
}
