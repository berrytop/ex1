#!/bin/bash

# Todo Backend 배포 스크립트
# 사용법: ./deploy.sh

set -e  # 오류 발생 시 스크립트 중단

# 색상 정의
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 변수 설정
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SERVICE_NAME="todo-backend"
SERVICE_FILE="/etc/systemd/system/${SERVICE_NAME}.service"

echo -e "${GREEN}=== Todo Backend 배포 시작 ===${NC}"

# 1. Node.js 확인
echo -e "${YELLOW}[1/6] Node.js 버전 확인...${NC}"
if ! command -v node &> /dev/null; then
    echo -e "${RED}오류: Node.js가 설치되어 있지 않습니다.${NC}"
    exit 1
fi
NODE_VERSION=$(node --version)
echo -e "${GREEN}Node.js 버전: ${NODE_VERSION}${NC}"

# 2. .env 파일 확인
echo -e "${YELLOW}[2/6] 환경 변수 파일 확인...${NC}"
if [ ! -f "${SCRIPT_DIR}/.env" ]; then
    echo -e "${YELLOW}.env 파일이 없습니다. env.example에서 복사합니다...${NC}"
    if [ -f "${SCRIPT_DIR}/env.example" ]; then
        cp "${SCRIPT_DIR}/env.example" "${SCRIPT_DIR}/.env"
        echo -e "${YELLOW}⚠️  .env 파일을 생성했습니다. 반드시 설정을 확인하고 수정하세요!${NC}"
    else
        echo -e "${RED}오류: env.example 파일을 찾을 수 없습니다.${NC}"
        exit 1
    fi
else
    echo -e "${GREEN}.env 파일이 존재합니다.${NC}"
fi

# 3. 의존성 설치
echo -e "${YELLOW}[3/6] npm 의존성 설치...${NC}"
cd "${SCRIPT_DIR}"
npm install --production
echo -e "${GREEN}의존성 설치 완료${NC}"

# 4. 데이터베이스 연결 테스트 (선택사항)
echo -e "${YELLOW}[4/6] 데이터베이스 연결 확인...${NC}"
if command -v mysql &> /dev/null; then
    # .env에서 DB 정보 읽기
    source "${SCRIPT_DIR}/.env"
    if mysql -h "${DB_HOST:-127.0.0.1}" -P "${DB_PORT:-3306}" -u "${DB_USER:-root}" -p"${DB_PASSWORD}" -e "USE ${DB_NAME:-todo};" 2>/dev/null; then
        echo -e "${GREEN}데이터베이스 연결 성공${NC}"
    else
        echo -e "${YELLOW}⚠️  데이터베이스 연결 실패. 설정을 확인하세요.${NC}"
    fi
else
    echo -e "${YELLOW}⚠️  mysql 클라이언트가 없어 데이터베이스 연결을 확인할 수 없습니다.${NC}"
fi

# 5. Systemd 서비스 확인 및 재시작
echo -e "${YELLOW}[5/6] Systemd 서비스 확인...${NC}"
if [ -f "${SERVICE_FILE}" ]; then
    echo -e "${GREEN}서비스 파일이 존재합니다. 재시작합니다...${NC}"
    sudo systemctl daemon-reload
    sudo systemctl restart "${SERVICE_NAME}"
    sleep 2
    if sudo systemctl is-active --quiet "${SERVICE_NAME}"; then
        echo -e "${GREEN}서비스가 정상적으로 실행 중입니다.${NC}"
    else
        echo -e "${RED}⚠️  서비스 시작에 실패했습니다. 로그를 확인하세요:${NC}"
        echo -e "${YELLOW}sudo journalctl -u ${SERVICE_NAME} -n 50${NC}"
    fi
else
    echo -e "${YELLOW}⚠️  Systemd 서비스 파일이 없습니다.${NC}"
    echo -e "${YELLOW}   서비스 파일을 생성하려면 todo-backend.service 파일을 /etc/systemd/system/에 복사하세요.${NC}"
fi

# 6. 최종 확인
echo -e "${YELLOW}[6/6] 배포 완료 확인...${NC}"
if [ -f "${SERVICE_FILE}" ] && sudo systemctl is-active --quiet "${SERVICE_NAME}"; then
    PORT=$(grep "^PORT=" "${SCRIPT_DIR}/.env" | cut -d '=' -f2 || echo "4000")
    echo -e "${GREEN}=== 배포 완료 ===${NC}"
    echo -e "${GREEN}서비스 상태:${NC}"
    sudo systemctl status "${SERVICE_NAME}" --no-pager -l
    echo -e "\n${GREEN}서비스 로그 확인:${NC}"
    echo -e "${YELLOW}sudo journalctl -u ${SERVICE_NAME} -f${NC}"
    echo -e "\n${GREEN}Health check:${NC}"
    echo -e "${YELLOW}curl http://localhost:${PORT}/health${NC}"
else
    echo -e "${YELLOW}⚠️  서비스가 실행되지 않았습니다. 수동으로 확인하세요.${NC}"
fi

echo -e "\n${GREEN}배포 스크립트 실행 완료!${NC}"




