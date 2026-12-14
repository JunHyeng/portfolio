#!/usr/bin/env bash
# 관리자 비밀번호 BCrypt 해시 만들기 (T15-2) — Render 환경변수 ADMIN_PASSWORD_HASH에 넣을 값
#
# 쓰는 법 (Git Bash 창에서, backend 폴더):
#   bash scripts/hash-password.sh
#
# - 비밀번호는 실행 중에 직접 입력 (글자가 화면에 안 보임)
# - 명령줄에 비밀번호를 쓰지 않으므로 명령 기록(history)에 남지 않음
# - Java에는 표준 입력으로 넘김 (프로세스 목록에 안 보임), 파일에도 저장하지 않음
# - 출력되는 $2a$10$… 한 줄만 Render에 넣는다 (평문 비밀번호는 어디에도 넣지 않음)
set -euo pipefail

cd "$(dirname "$0")/.."

if [ ! -t 0 ]; then
  echo "직접 입력할 수 있는 창(Git Bash)에서 실행해 주세요." >&2
  exit 1
fi

echo "BCrypt 라이브러리 위치를 찾는 중… (처음엔 조금 걸려요)"
CP=$(./gradlew -q --console=plain printHashClasspath | tr -d '\r' | tail -n 1)
if [ -z "$CP" ]; then
  echo "라이브러리를 찾지 못했습니다. backend 폴더에서 ./gradlew build 를 한 번 실행한 뒤 다시 해 주세요." >&2
  exit 1
fi

MIN_LENGTH=12
read -r -s -p "관리자 비밀번호 (${MIN_LENGTH}자 이상, 화면에 안 보여요): " PASSWORD
echo
read -r -s -p "한 번 더 입력: " CONFIRM
echo

if [ "$PASSWORD" != "$CONFIRM" ]; then
  unset PASSWORD CONFIRM
  echo "두 번 입력한 비밀번호가 다릅니다. 다시 실행해 주세요." >&2
  exit 1
fi
unset CONFIRM
if [ "${#PASSWORD}" -lt "$MIN_LENGTH" ]; then
  unset PASSWORD
  echo "비밀번호가 너무 짧습니다 (${MIN_LENGTH}자 이상)." >&2
  exit 1
fi

# printf는 bash 내장 명령이라 비밀번호가 프로세스 목록에 나타나지 않음
HASH=$(printf '%s\n' "$PASSWORD" | java -cp "$CP" scripts/HashPassword.java)
unset PASSWORD

echo
echo "아래 한 줄을 Render 환경변수 ADMIN_PASSWORD_HASH 에 그대로 넣으세요:"
echo
echo "$HASH"
echo
echo "(비밀번호는 저장하지 않았습니다. 이 창을 닫으면 해시도 화면에서 사라집니다.)"
