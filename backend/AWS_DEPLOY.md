# AWS 배포 가이드

이 문서는 Todo 애플리케이션을 AWS에 배포하는 방법을 설명합니다.

## 배포 옵션 개요

1. **EC2 + RDS** (권장) - 전통적인 방식, 유연성 높음
2. **Elastic Beanstalk** - 간단한 배포, 자동 스케일링
3. **ECS (Fargate)** - 컨테이너 기반 배포
4. **Lightsail** - 간단한 시작, 저렴한 비용

이 가이드는 **EC2 + RDS** 방식을 중심으로 설명합니다.

---

## 방법 1: EC2 + RDS 배포 (권장)

### 사전 준비

1. AWS 계정 생성 및 로그인
2. AWS CLI 설치 (선택사항, 로컬에서 사용 시)
3. SSH 키 페어 생성

### 1단계: RDS 데이터베이스 생성

#### 1.1 RDS 콘솔 접속
- AWS 콘솔 → RDS → 데이터베이스 생성

#### 1.2 데이터베이스 설정
```
엔진: MariaDB
템플릿: 프로덕션 (또는 개발/테스트)
버전: MariaDB 10.11 이상

DB 인스턴스 식별자: todo-db
마스터 사용자 이름: admin
마스터 암호: [강력한 비밀번호 설정]

인스턴스 클래스: db.t3.micro (프리티어) 또는 db.t3.small
스토리지: 20GB (프리티어) 또는 더 큰 용량
```

#### 1.3 네트워크 및 보안 설정
```
VPC: 기본 VPC 또는 새 VPC
퍼블릭 액세스: 아니요 (보안상 권장)
VPC 보안 그룹: 새로 생성
보안 그룹 이름: todo-db-sg
```

#### 1.4 데이터베이스 인증 및 추가 설정
```
데이터베이스 이름: todo
백업: 활성화 (권장)
백업 보존 기간: 7일
```

#### 1.5 보안 그룹 규칙 설정
RDS 생성 후, 보안 그룹에 EC2 인스턴스의 보안 그룹을 추가:
- 인바운드 규칙: MySQL/Aurora (3306) 포트
- 소스: EC2 보안 그룹 ID

### 2단계: EC2 인스턴스 생성

#### 2.1 EC2 인스턴스 시작
- AWS 콘솔 → EC2 → 인스턴스 시작

#### 2.2 인스턴스 설정
```
이름: todo-backend-server
AMI: Amazon Linux 2023 또는 Ubuntu Server 22.04 LTS
인스턴스 유형: t3.micro (프리티어) 또는 t3.small
키 페어: 새로 생성 또는 기존 키 사용
네트워크 설정: 기본 VPC
퍼블릭 IP: 활성화
보안 그룹: 새로 생성
  - SSH (22): 내 IP
  - HTTP (80): 0.0.0.0/0
  - HTTPS (443): 0.0.0.0/0
  - 사용자 지정 TCP (4000): 0.0.0.0/0 (또는 특정 IP만)
```

#### 2.3 스토리지 설정
```
볼륨 크기: 8GB (프리티어) 또는 20GB
볼륨 유형: gp3
```

### 3단계: EC2 인스턴스 설정

#### 3.1 SSH 접속
```bash
# Windows (PowerShell)
ssh -i your-key.pem ec2-user@your-ec2-public-ip

# Linux/Mac
chmod 400 your-key.pem
ssh -i your-key.pem ec2-user@your-ec2-public-ip

# Ubuntu의 경우 사용자명이 'ubuntu'일 수 있음
ssh -i your-key.pem ubuntu@your-ec2-public-ip
```

#### 3.2 필수 소프트웨어 설치

**Amazon Linux 2023의 경우:**
```bash
# 시스템 업데이트
sudo dnf update -y

# Node.js 18 설치
sudo dnf install -y nodejs npm

# Git 설치
sudo dnf install -y git

# MariaDB 클라이언트 설치 (선택사항, 테스트용)
sudo dnf install -y mariadb105
```

**Ubuntu 22.04의 경우:**
```bash
# 시스템 업데이트
sudo apt-get update
sudo apt-get upgrade -y

# Node.js 18 설치
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Git 설치
sudo apt-get install -y git

# MariaDB 클라이언트 설치 (선택사항)
sudo apt-get install -y mariadb-client
```

#### 3.3 프로젝트 배포

```bash
# 프로젝트 디렉토리 생성
sudo mkdir -p /opt/todo-backend
sudo chown $USER:$USER /opt/todo-backend
cd /opt/todo-backend

# Git 저장소에서 클론
git clone <your-repo-url> .

# 또는 SCP로 파일 업로드 (로컬에서)
# scp -i your-key.pem -r /path/to/project/* ec2-user@your-ec2-ip:/opt/todo-backend/
```

#### 3.4 환경 변수 설정

```bash
cd /opt/todo-backend/backend

# .env 파일 생성
cp env.example .env
nano .env  # 또는 vi .env
```

`.env` 파일 내용:
```env
PORT=4000
DB_HOST=your-rds-endpoint.region.rds.amazonaws.com
DB_PORT=3306
DB_USER=admin
DB_PASSWORD=your-rds-password
DB_NAME=todo
DB_CONNECTION_LIMIT=10
NODE_ENV=production
```

**중요:** RDS 엔드포인트는 RDS 콘솔에서 확인할 수 있습니다.

#### 3.5 의존성 설치

```bash
cd /opt/todo-backend/backend
npm install --production
```

#### 3.6 데이터베이스 초기화

```bash
# RDS에 직접 접속하여 데이터베이스 생성
mysql -h your-rds-endpoint.region.rds.amazonaws.com -u admin -p

# MySQL 프롬프트에서:
CREATE DATABASE todo CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
EXIT;
```

또는 애플리케이션 시작 시 자동으로 테이블이 생성됩니다.

### 4단계: Systemd 서비스 설정

#### 4.1 서비스 파일 생성

```bash
sudo nano /etc/systemd/system/todo-backend.service
```

서비스 파일 내용:
```ini
[Unit]
Description=Todo Backend API Server
After=network.target
Wants=network.target

[Service]
Type=simple
User=ec2-user
; **참고:** Ubuntu의 경우 User와 Group을 `ubuntu`로 변경하세요.
Group=ec2-user
WorkingDirectory=/opt/todo-backend/backend
Environment=NODE_ENV=production
EnvironmentFile=/opt/todo-backend/backend/.env
ExecStart=/usr/bin/node src/server.js
Restart=always
RestartSec=10
StandardOutput=journal
StandardError=journal
SyslogIdentifier=todo-backend

# 보안 설정
NoNewPrivileges=true
PrivateTmp=true
ReadWritePaths=/opt/todo-backend/backend

# 리소스 제한
LimitNOFILE=65536
MemoryMax=512M

[Install]
WantedBy=multi-user.target
```

**참고:** Ubuntu의 경우 User와 Group을 `ubuntu`로 변경하세요.

#### 4.2 서비스 시작

```bash
# systemd 재로드
sudo systemctl daemon-reload

# 서비스 활성화 및 시작
sudo systemctl enable todo-backend
sudo systemctl start todo-backend

# 서비스 상태 확인
sudo systemctl status todo-backend

# 로그 확인
sudo journalctl -u todo-backend -f
```

### 5단계: Nginx 리버스 프록시 설정 (권장)

#### 5.1 Nginx 설치

**Amazon Linux 2023:**
```bash
sudo dnf install -y nginx
```

**Ubuntu:**
```bash
sudo apt-get install -y nginx
```

#### 5.2 Nginx 설정

```bash
sudo nano /etc/nginx/conf.d/todo-backend.conf
```

설정 내용:
```nginx
server {
    listen 80;
    server_name your-domain.com;  # 또는 EC2 퍼블릭 IP

    # 프론트엔드 정적 파일 서빙 (선택사항)
    location / {
        root /opt/todo-backend;
        try_files $uri $uri/ /index.html;
    }

    # API 프록시
    location /api {
        proxy_pass http://localhost:4000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # Health check
    location /health {
        proxy_pass http://localhost:4000;
    }
}
```

#### 5.3 Nginx 시작

```bash
# 설정 테스트
sudo nginx -t

# Nginx 시작 및 자동 시작 설정
sudo systemctl enable nginx
sudo systemctl start nginx

# 상태 확인
sudo systemctl status nginx
```

### 6단계: SSL 인증서 설정 (Let's Encrypt)

#### 6.1 Certbot 설치

**Amazon Linux 2023:**
```bash
sudo dnf install -y certbot python3-certbot-nginx
```

**Ubuntu:**
```bash
sudo apt-get install -y certbot python3-certbot-nginx
```

#### 6.2 인증서 발급

```bash
# 도메인이 있는 경우
sudo certbot --nginx -d your-domain.com

# 도메인이 없는 경우 (IP만 있는 경우) SSL 설정은 건너뛸 수 있습니다
```

### 7단계: 보안 그룹 업데이트

EC2 보안 그룹에서:
- HTTP (80): 0.0.0.0/0
- HTTPS (443): 0.0.0.0/0
- 포트 4000은 더 이상 필요하지 않을 수 있습니다 (Nginx 사용 시)

---

## 방법 2: Elastic Beanstalk 배포

Elastic Beanstalk는 애플리케이션 배포와 관리를 자동화합니다.

### 1단계: 애플리케이션 준비

#### 1.1 `.ebextensions` 디렉토리 생성

```bash
mkdir -p backend/.ebextensions
```

#### 1.2 환경 변수 설정 파일 생성

`backend/.ebextensions/environment.config`:
```yaml
option_settings:
  aws:elasticbeanstalk:application:environment:
    NODE_ENV: production
    PORT: 8080
  aws:elasticbeanstalk:container:nodejs:
    NodeCommand: "npm start"
```

#### 1.3 RDS 연결 설정

Elastic Beanstalk 콘솔에서:
1. 환경 생성 → 환경 추가
2. 데이터베이스 추가 → RDS 인스턴스 생성
3. 환경 변수에 RDS 엔드포인트 설정

### 2단계: 배포 패키지 생성

```bash
cd backend
zip -r ../todo-backend.zip . -x "node_modules/*" ".env" ".git/*"
```

### 3단계: Elastic Beanstalk에 업로드

1. AWS 콘솔 → Elastic Beanstalk
2. 애플리케이션 생성
3. 환경 생성 → Node.js 플랫폼 선택
4. 업로드 → 생성한 ZIP 파일 업로드
5. 환경 변수 설정 (RDS 정보 포함)

---

## 방법 3: S3 + CloudFront (프론트엔드 정적 호스팅)

프론트엔드를 S3에 호스팅하고 CloudFront로 CDN을 구성할 수 있습니다.

### 1단계: S3 버킷 생성

```bash
# AWS CLI 사용 (또는 콘솔에서)
aws s3 mb s3://your-todo-frontend-bucket
aws s3 website s3://your-todo-frontend-bucket --index-document index.html
```

### 2단계: 정적 파일 업로드

```bash
# 프론트엔드 파일 업로드
aws s3 sync . s3://your-todo-frontend-bucket --exclude "backend/*" --exclude ".git/*"
```

### 3단계: CloudFront 배포 생성

1. AWS 콘솔 → CloudFront
2. 배포 생성
3. 원본 도메인: S3 버킷 선택
4. 뷰어 프로토콜 정책: HTTPS만 또는 리디렉션
5. 배포 생성

### 4단계: CORS 설정

백엔드 API와 통신하기 위해 CORS 설정이 필요합니다. `backend/src/app.js`에서 이미 CORS가 설정되어 있어야 합니다.

---

## 비용 최적화

### 프리티어 활용
- EC2: t3.micro (750시간/월)
- RDS: db.t3.micro (750시간/월)
- S3: 5GB 스토리지

### 비용 절감 팁
1. 불필요한 인스턴스 중지
2. 스냅샷 정리
3. 사용하지 않는 리소스 삭제
4. Reserved Instances 고려 (장기 사용 시)

---

## 모니터링 및 로깅

### CloudWatch 설정

#### 1. 로그 그룹 생성
```bash
aws logs create-log-group --log-group-name /aws/ec2/todo-backend
```

#### 2. Systemd 서비스에 CloudWatch 로그 에이전트 설정
- CloudWatch Logs 에이전트 설치 및 설정

### CloudWatch 알람 설정
- CPU 사용률
- 메모리 사용률
- 데이터베이스 연결 수
- 애플리케이션 오류율

---

## 백업 및 복구

### RDS 자동 백업
- RDS는 자동으로 백업을 수행합니다
- 백업 보존 기간 설정 (기본 7일)

### 수동 스냅샷 생성
```bash
aws rds create-db-snapshot \
  --db-instance-identifier todo-db \
  --db-snapshot-identifier todo-db-snapshot-$(date +%Y%m%d)
```

### EC2 스냅샷
- EC2 콘솔 → 볼륨 → 스냅샷 생성

---

## 보안 체크리스트

- [ ] RDS 퍼블릭 액세스 비활성화
- [ ] 보안 그룹 규칙 최소화 (필요한 IP만 허용)
- [ ] `.env` 파일 권한: `chmod 600 .env`
- [ ] SSL/TLS 인증서 설정 (HTTPS)
- [ ] 정기적인 보안 업데이트
- [ ] IAM 역할 사용 (액세스 키 대신)
- [ ] CloudWatch 로그 모니터링
- [ ] 데이터베이스 비밀번호 강력하게 설정
- [ ] 백업 자동화 설정

---

## 문제 해결

### EC2 인스턴스에 접속할 수 없는 경우
1. 보안 그룹 규칙 확인 (SSH 포트 22)
2. 키 페어 파일 권한 확인: `chmod 400 your-key.pem`
3. 퍼블릭 IP 확인

### 데이터베이스 연결 실패
1. RDS 보안 그룹에 EC2 보안 그룹 추가 확인
2. `.env` 파일의 RDS 엔드포인트 확인
3. RDS 퍼블릭 액세스 설정 확인 (필요 시)

### 애플리케이션이 시작되지 않는 경우
```bash
# 로그 확인
sudo journalctl -u todo-backend -n 100

# 환경 변수 확인
cat /opt/todo-backend/backend/.env

# 수동 실행 테스트
cd /opt/todo-backend/backend
node src/server.js
```

### 포트가 열리지 않는 경우
1. 보안 그룹 인바운드 규칙 확인
2. 방화벽 설정 확인 (ufw, firewalld)
3. 애플리케이션이 올바른 포트에서 리스닝하는지 확인

---

## 업데이트 및 재배포

### 코드 업데이트

```bash
# EC2에 SSH 접속
ssh -i your-key.pem ec2-user@your-ec2-ip

# 프로젝트 디렉토리로 이동
cd /opt/todo-backend

# 코드 업데이트
git pull

# 또는 새 파일 업로드
# scp -i your-key.pem -r /path/to/project/* ec2-user@your-ec2-ip:/opt/todo-backend/

# 의존성 업데이트
cd backend
npm install --production

# 서비스 재시작
sudo systemctl restart todo-backend

# 상태 확인
sudo systemctl status todo-backend
```

---

## 추가 리소스

- [AWS EC2 문서](https://docs.aws.amazon.com/ec2/)
- [AWS RDS 문서](https://docs.aws.amazon.com/rds/)
- [AWS Elastic Beanstalk 문서](https://docs.aws.amazon.com/elasticbeanstalk/)
- [AWS 보안 모범 사례](https://aws.amazon.com/security/best-practices/)

---

## 요약: 빠른 배포 체크리스트

1. [ ] RDS 데이터베이스 생성 및 보안 그룹 설정
2. [ ] EC2 인스턴스 생성 및 보안 그룹 설정
3. [ ] EC2에 SSH 접속
4. [ ] Node.js 및 필수 소프트웨어 설치
5. [ ] 프로젝트 코드 배포
6. [ ] `.env` 파일 설정 (RDS 엔드포인트 포함)
7. [ ] 의존성 설치 (`npm install --production`)
8. [ ] Systemd 서비스 설정 및 시작
9. [ ] Nginx 설정 (선택사항)
10. [ ] SSL 인증서 설정 (선택사항)
11. [ ] 테스트 및 모니터링 설정

