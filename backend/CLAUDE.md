# Backend
- 명령: ./gradlew bootRun (dev 프로필, H2) / ./gradlew test
- 패키지: com.akin.portfolio.domain.<도메인>, global/
- Controller → Service → Repository. Entity 직접 반환 금지, DTO는 record
- Entity에 setter 금지, 의미 있는 메서드 사용
- Entity 바꾸면 Flyway SQL 추가 (ddl-auto: validate)
- 예외는 BusinessException(ErrorCode) → GlobalExceptionHandler
- 새 기능마다 Service 테스트, 주요 API는 MockMvc 테스트
