# 백엔드 API 이미지 (T15-2) — Render 무료 Web Service(메모리 512MB)에서 실행
# 1단계: JDK로 jar 만들기 / 2단계: JRE만 있는 작은 이미지로 실행

# ── 1단계: 빌드 ──
FROM eclipse-temurin:25-jdk-noble AS build
WORKDIR /workspace

# Gradle·라이브러리를 먼저 받아 두면 코드만 바뀐 다음 빌드는 이 층을 다시 씀 (빌드 시간 단축)
COPY gradlew settings.gradle build.gradle ./
COPY gradle gradle
RUN chmod +x gradlew && ./gradlew --no-daemon dependencies > /dev/null

# 코드 복사 후 실행 파일(app.jar) 만들기. 테스트는 내 PC에서 ./gradlew test로 돌리고 여기선 건너뜀(무료 빌드 시간 절약)
COPY src src
RUN ./gradlew --no-daemon bootJar -x test

# ── 2단계: 실행 ──
FROM eclipse-temurin:25-jre-noble
WORKDIR /app

# root가 아닌 전용 사용자로 실행 (보안)
RUN groupadd --system app && useradd --system --gid app --no-create-home app
COPY --from=build /workspace/build/libs/app.jar app.jar
USER app

# 서버 시각은 한국 시각 (main에서도 정하지만 로그·JVM 기본값까지 맞춤, 9-2)
ENV TZ=Asia/Seoul
# 메모리 512MB에 맞춤: 힙은 컨테이너 메모리의 60%, 작은 서버에 맞는 SerialGC, 스레드 스택 축소,
# 메모리가 모자라면 바로 끝내서 Render가 다시 켜게 함
ENV JAVA_TOOL_OPTIONS="-XX:MaxRAMPercentage=60 -XX:+UseSerialGC -Xss512k -XX:+ExitOnOutOfMemoryError"

# Render는 PORT 환경변수로 포트를 알려 줌 (application.yml server.port=${PORT:8080})
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "/app/app.jar"]
