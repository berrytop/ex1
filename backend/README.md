# Todo Backend (Express + MariaDB)

## Prerequisites

- Node.js 18+
- MariaDB instance with database `todo`

## Environment

1. Copy `env.example` to `.env` and update values if needed.
2. Ensure the `todo` database exists and the `root` user password matches the configured value (`1234` by default).

## Install & Run

### 방법 1: 배치 파일 사용 (PowerShell 실행 정책 문제 해결)

```bash
start.bat
```

### 방법 2: cmd에서 직접 실행

```bash
cd backend
node src/server.js
```

### 방법 3: cmd에서 npm 사용

```bash
cd backend
cmd /c npm run start
```

### 방법 4: PowerShell 실행 정책 변경 (관리자 권한 필요)

```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
npm run start
```

## Server

The server listens on `http://localhost:4000` by default and exposes:

- `GET /health` – health check
- `GET /api/todos` – list todos
- `POST /api/todos` – create todo
- `PATCH /api/todos/:id` – update todo (partial)
- `DELETE /api/todos/:id` – delete todo

## Request Payloads

### Create Todo

```json
{
  "text": "새 할 일",
  "dueAt": "2025-12-31T15:00:00.000Z"
}
```

### Update Todo

```json
{
  "text": "수정된 할 일",
  "completed": true,
  "dueAt": null
}
```

## Notes

- Tables are created automatically on startup via `runMigrations()`.
- For development auto-reload, you can install `nodemon` and change the `dev` script to `nodemon src/server.js`.

## 배포

- **리눅스 서버 배포**: [DEPLOY.md](./DEPLOY.md) 참조
- **AWS 클라우드 배포**: [AWS_DEPLOY.md](./AWS_DEPLOY.md) 참조