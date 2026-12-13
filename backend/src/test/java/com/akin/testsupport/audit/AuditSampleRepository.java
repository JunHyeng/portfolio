package com.akin.testsupport.audit;

import org.springframework.data.jpa.repository.JpaRepository;

interface AuditSampleRepository extends JpaRepository<AuditSample, Long> {
}
