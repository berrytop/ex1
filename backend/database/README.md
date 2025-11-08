# 데이터베이스 스키마

## 파일 설명

- `schema.sql`: 상세한 주석과 인덱스가 포함된 완전한 스키마 정의
- `init.sql`: 간단한 초기화 스크립트

## 실행 방법

### 방법 1: MySQL 명령줄에서 실행

```bash
# 데이터베이스와 테이블 생성
mysql -u root -p1234 < database/init.sql

# 또는 상세 스키마 사용
mysql -u root -p1234 < database/schema.sql
```

### 방법 2: MySQL 클라이언트에서 직접 실행

```sql
-- MySQL/MariaDB 클라이언트 접속
mysql -u root -p1234

-- SQL 파일 내용을 복사하여 실행하거나
source database/init.sql;
```

### 방법 3: Node.js 백엔드 자동 생성

백엔드 서버를 시작하면 자동으로 테이블이 생성됩니다:

```bash
cd backend
npm run start
```

## 테이블 구조

### todos 테이블

| 컬럼명 | 타입 | NULL | 기본값 | 설명 |
|--------|------|------|--------|------|
| id | INT UNSIGNED | NOT NULL | AUTO_INCREMENT | 할 일 고유 ID (Primary Key) |
| text | VARCHAR(255) | NOT NULL | - | 할 일 내용 |
| completed | TINYINT(1) | NOT NULL | 0 | 완료 여부 (0: 미완료, 1: 완료) |
| due_at | DATETIME | NULL | - | 마감일시 |
| completed_at | DATETIME | NULL | - | 완료일시 |
| created_at | DATETIME | NOT NULL | CURRENT_TIMESTAMP | 생성일시 |
| updated_at | DATETIME | NOT NULL | CURRENT_TIMESTAMP | 수정일시 (자동 업데이트) |

## 샘플 데이터 삽입 (선택사항)

```sql
USE todo;

INSERT INTO todos (text, due_at) VALUES
  ('프로젝트 계획서 작성', '2025-12-31 18:00:00'),
  ('데이터베이스 설계', '2025-12-15 12:00:00'),
  ('API 개발', NULL);

-- 완료된 할 일
UPDATE todos SET completed = 1, completed_at = NOW() WHERE id = 1;
```

## 테이블 확인

```sql
USE todo;

-- 테이블 목록 확인
SHOW TABLES;

-- 테이블 구조 확인
DESCRIBE todos;

-- 데이터 확인
SELECT * FROM todos;
```

