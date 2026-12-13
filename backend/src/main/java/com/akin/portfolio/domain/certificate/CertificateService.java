package com.akin.portfolio.domain.certificate;

import com.akin.portfolio.domain.certificate.dto.CertificateResponse;
import com.akin.portfolio.global.common.SortOrders;
import com.akin.portfolio.global.error.BusinessException;
import com.akin.portfolio.global.error.ErrorCode;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** 관리자 자격증·학력 (3-9): 목록·생성·수정·삭제·순서 변경. 경력과 같은 패턴 */
@Service
@Transactional(readOnly = true)
public class CertificateService {

	private final CertificateRepository certificateRepository;

	public CertificateService(CertificateRepository certificateRepository) {
		this.certificateRepository = certificateRepository;
	}

	public List<CertificateResponse> findAll() {
		return certificateRepository.findAllByOrderBySortOrderAsc().stream().map(CertificateResponse::from).toList();
	}

	/** 생성 — 맨 뒤에 붙는다 */
	@Transactional
	public CertificateResponse create(CertificateContent content) {
		int lastOrder = certificateRepository.findMaxSortOrder();
		return CertificateResponse.from(certificateRepository.save(new Certificate(content, lastOrder + 1)));
	}

	/** 수정 — 순서는 그대로 */
	@Transactional
	public CertificateResponse update(Long id, CertificateContent content) {
		Certificate certificate = getCertificate(id);
		certificate.update(content);
		certificateRepository.flush(); // 응답에 새 수정 시각이 담기게
		return CertificateResponse.from(certificate);
	}

	/** 삭제 — 남은 순서를 1부터 다시 */
	@Transactional
	public void delete(Long id) {
		certificateRepository.delete(getCertificate(id));
		certificateRepository.flush();
		SortOrders.renumber(certificateRepository.findAllByOrderBySortOrderAsc());
	}

	/** 순서 변경 — 전체 id를 새 순서대로 (아니면 400) */
	@Transactional
	public List<CertificateResponse> reorder(List<Long> ids) {
		List<Certificate> ordered = SortOrders.reorder(certificateRepository.findAll(), ids);
		certificateRepository.flush();
		return ordered.stream().map(CertificateResponse::from).toList();
	}

	private Certificate getCertificate(Long id) {
		return certificateRepository.findById(id)
				.orElseThrow(() -> new BusinessException(ErrorCode.CERTIFICATE_NOT_FOUND));
	}
}
