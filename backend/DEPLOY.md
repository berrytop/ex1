# 리눅스 서버 배포 가이드

이 문서는 Todo 백엔드 애플리케이션을 리눅스 서버에 배포하는 방법을 설명합니다.

> **AWS 배포 가이드**: AWS 클라우드에 배포하려면 [AWS_DEPLOY.md](./AWS_DEPLOY.md)를 참조하세요.

## 사전 요구사항

### 1. 서버 환경
- Ubuntu 20.04+ 또는 CentOS 7+ (또는 다른 리눅스 배포판)
- Node.js 18 이상
- MariaDB 또는 MySQL 10.3 이상
- Git (코드 배포용)

### 2. 필수 소프트웨어 설치

#### Node.js 설치 (Ubuntu/Debian)
```bash
# NodeSource 저장소 추가
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# 설치 확인
node --version
npm --version
```

#### Node.js 설치 (CentOS/RHEL)
```bash
# NodeSource 저장소 추가
curl -fsSL https://rpm.nodesource.com/setup_18.x | sudo bash -
sudo yum install -y nodejs

# 설치 확인
node --version
npm --version
```

#### MariaDB 설치
```bash
# Ubuntu/Debian
sudo apt-get update
sudo apt-get install -y mariadb-server mariadb-client
sudo systemctl start mariadb
sudo systemctl enable mariadb

# CentOS/RHEL
sudo yum install -y mariadb-server mariadb
sudo systemctl start mariadb
sudo systemctl enable mariadb

# 보안 설정 (초기 설정)
sudo mysql_secure_installation
```

## 배포 단계

### 1. 프로젝트 디렉토리 생성 및 클론

```bash
# 배포 디렉토리 생성
sudo mkdir -p /opt/todo-backend
sudo chown $USER:$USER /opt/todo-backend

# Git 저장소에서 클론 (또는 파일 업로드)
cd /opt/todo-backend
git clone <your-repo-url> .
# 또는 SCP로 파일 업로드
```

### 2. 의존성 설치

```bash
cd /opt/todo-backend/backend
npm install --production
```

### 3. 환경 변수 설정

```bash
# .env 파일 생성
cp env.example .env
nano .env  # 또는 vi .env
```

`.env` 파일 내용 예시:
```env
PORT=4000
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=todo_user
DB_PASSWORD=your_secure_password
DB_NAME=todo
DB_CONNECTION_LIMIT=10
```

**보안 주의사항:**
- 프로덕션 환경에서는 강력한 비밀번호 사용
- `.env` 파일은 절대 Git에 커밋하지 않음
- 파일 권한 설정: `chmod 600 .env`

### 4. 데이터베이스 설정

```bash
# MariaDB 접속
sudo mysql -u root -p

# 데이터베이스 및 사용자 생성
CREATE DATABASE todo CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'todo_user'@'localhost' IDENTIFIED BY 'your_secure_password';
GRANT ALL PRIVILEGES ON todo.* TO 'todo_user'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

### 5. 방화벽 설정 (필요시)

```bash
# Ubuntu/Debian (ufw)
sudo ufw allow 4000/tcp
sudo ufw reload

# CentOS/RHEL (firewalld)
sudo firewall-cmd --permanent --add-port=4000/tcp
sudo firewall-cmd --reload
```

### 6. Systemd 서비스 설정

```bash
# 서비스 파일 복사
sudo cp todo-backend.service /etc/systemd/system/

# 서비스 파일 수정 (경로 확인)
sudo nano /etc/systemd/system/todo-backend.service

# systemd 재로드
sudo systemctl daemon-reload

# 서비스 활성화 및 시작
sudo systemctl enable todo-backend
sudo systemctl start todo-backend

# 서비스 상태 확인
sudo systemctl status todo-backend
```

### 7. 로그 확인

```bash
# 실시간 로그 확인
sudo journalctl -u todo-backend -f

# 최근 로그 확인
sudo journalctl -u todo-backend -n 50
```

## 배포 스크립트 사용 (자동화)

`deploy.sh` 스크립트를 사용하여 자동 배포:

```bash
chmod +x deploy.sh
./deploy.sh
```

스크립트는 다음 작업을 수행합니다:
- 의존성 설치
- 환경 변수 확인
- 서비스 재시작

## Nginx 리버스 프록시 설정 (선택사항)

프로덕션 환경에서는 Nginx를 리버스 프록시로 사용하는 것을 권장합니다.

### Nginx 설치
```bash
# Ubuntu/Debian
sudo apt-get install -y nginx

# CentOS/RHEL
sudo yum install -y nginx
```

### Nginx 설정 파일 생성
```bash
sudo nano /etc/nginx/sites-available/todo-backend
```

설정 내용:
```nginx
server {
    listen 80;
    server_name your-domain.com;  # 또는 서버 IP

    location / {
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
}
```

### Nginx 활성화 및 재시작
```bash
# Ubuntu/Debian
sudo ln -s /etc/nginx/sites-available/todo-backend /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx

# CentOS/RHEL
sudo cp /etc/nginx/sites-available/todo-backend /etc/nginx/conf.d/todo-backend.conf
sudo nginx -t
sudo systemctl restart nginx
```

## SSL 인증서 설정 (Let's Encrypt)

HTTPS를 사용하려면 Let's Encrypt를 사용:

```bash
# Certbot 설치
sudo apt-get install -y certbot python3-certbot-nginx  # Ubuntu/Debian
sudo yum install -y certbot python3-certbot-nginx    # CentOS/RHEL

# 인증서 발급
sudo certbot --nginx -d your-domain.com
```

## 업데이트 및 재배포

코드 업데이트 시:

```bash
cd /opt/todo-backend/backend

# 코드 업데이트 (Git 사용 시)
git pull

# 의존성 업데이트
npm install --production

# 서비스 재시작
sudo systemctl restart todo-backend

# 상태 확인
sudo systemctl status todo-backend
```

## 문제 해결

### 서비스가 시작되지 않는 경우
```bash
# 로그 확인
sudo journalctl -u todo-backend -n 100

# 환경 변수 확인
cat /opt/todo-backend/backend/.env

# 데이터베이스 연결 확인
mysql -u todo_user -p -h 127.0.0.1 todo
```

### 포트가 이미 사용 중인 경우
```bash
# 포트 사용 확인
sudo netstat -tlnp | grep 4000
# 또는
sudo ss -tlnp | grep 4000

# 프로세스 종료 후 재시작
sudo systemctl restart todo-backend
```

### 데이터베이스 연결 오류
- `.env` 파일의 DB 설정 확인
- MariaDB 서비스 상태 확인: `sudo systemctl status mariadb`
- 방화벽 규칙 확인
- 데이터베이스 사용자 권한 확인

## 모니터링

### PM2 사용 (선택사항)

Systemd 대신 PM2를 사용할 수도 있습니다:

```bash
# PM2 설치
sudo npm install -g pm2

# PM2로 시작
cd /opt/todo-backend/backend
pm2 start src/server.js --name todo-backend

# 자동 시작 설정
pm2 startup
pm2 save
```

## 백업

### 데이터베이스 백업
```bash
# 백업 스크립트 생성
sudo nano /opt/backup-todo-db.sh
```

```bash
#!/bin/bash
BACKUP_DIR="/opt/backups"
DATE=$(date +%Y%m%d_%H%M%S)
mkdir -p $BACKUP_DIR
mysqldump -u todo_user -p'your_password' todo > $BACKUP_DIR/todo_$DATE.sql
find $BACKUP_DIR -name "todo_*.sql" -mtime +7 -delete  # 7일 이상 된 백업 삭제
```

```bash
chmod +x /opt/backup-todo-db.sh

# Crontab에 추가 (매일 새벽 2시)
crontab -e
# 추가: 0 2 * * * /opt/backup-todo-db.sh
```

## 보안 체크리스트

- [ ] `.env` 파일 권한: `chmod 600 .env`
- [ ] 데이터베이스 사용자에 최소 권한만 부여
- [ ] 방화벽 설정 확인
- [ ] SSL/TLS 인증서 설정 (프로덕션)
- [ ] 정기적인 보안 업데이트
- [ ] 로그 모니터링 설정
- [ ] 백업 자동화 설정

