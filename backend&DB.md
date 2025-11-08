# 백엔드 구성 요청
_Exported on 11/8/2025 at 02:42:26 GMT+9 from Cursor (2.0.64)_

---

**User**

이 프로잭트애서 백엔드를 구성해줘

- 백엔드: Node.js, Express

- DB: mariadb (database 이름 : todo,  root(password:1234) 사용 )

---

**Cursor**

```javascript
const mysql = require('mysql2/promise');

const {
  DB_HOST = 'localhost',
  DB_PORT = 3306,
  DB_USER = 'root',
  DB_PASSWORD = '',
  DB_NAME = 'todo',
  DB_CONNECTION_LIMIT = 10,
} = process.env;

let pool;

function getPool() {
  if (!pool) {
    pool = mysql.createPool({
      host: DB_HOST,
      port: Number(DB_PORT),
      user: DB_USER,
      password: DB_PASSWORD,
      database: DB_NAME,
      waitForConnections: true,
      connectionLimit: Number(DB_CONNECTION_LIMIT) || 10,
      namedPlaceholders: true,
    });
  }
  return pool;
}

module.exports = {
  getPool,
};

```

```javascript
const { getPool } = require('./pool');

async function runMigrations() {
  const pool = getPool();

  const createTableSql = `
    CREATE TABLE IF NOT EXISTS todos (
      id INT UNSIGNED NOT NULL AUTO_INCREMENT,
      text VARCHAR(255) NOT NULL,
      completed TINYINT(1) NOT NULL DEFAULT 0,
      due_at DATETIME NULL,
      completed_at DATETIME NULL,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      PRIMARY KEY (id)
    )
    ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `;

  await pool.execute(createTableSql);
}

module.exports = {
  runMigrations,
};

```

```javascript
const { getPool } = require('../db/pool');

function mapRow(row) {
  if (!row) return null;
  return {
    id: row.id,
    text: row.text,
    completed: row.completed === 1,
    dueAt: row.due_at ? row.due_at.toISOString() : null,
    completedAt: row.completed_at ? row.completed_at.toISOString() : null,
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
  };
}

async function listTodos(req, res, next) {
  try {
    const pool = getPool();
    const [rows] = await pool.query(
      'SELECT id, text, completed, due_at, completed_at, created_at, updated_at FROM todos ORDER BY created_at DESC'
    );
    res.json(rows.map(mapRow));
  } catch (error) {
    next(error);
  }
}

async function createTodo(req, res, next) {
  try {
    const { text, dueAt } = req.body;
    const value = String(text || '').trim();
    if (!value) {
      res.status(400).json({ message: 'text is required' });
      return;
    }

    const pool = getPool();
    const dueDate = dueAt ? new Date(dueAt) : null;
    const [result] = await pool.execute(
      'INSERT INTO todos (text, due_at) VALUES (?, ?)',
      [value, dueDate ? dueDate : null]
    );

    const [rows] = await pool.execute(
      'SELECT id, text, completed, due_at, completed_at, created_at, updated_at FROM todos WHERE id = ?',
      [result.insertId]
    );

    res.status(201).json(mapRow(rows[0]));
  } catch (error) {
    next(error);
  }
}

async function updateTodo(req, res, next) {
  try {
    const { id } = req.params;
    const todoId = Number(id);
    if (!Number.isInteger(todoId)) {
      res.status(400).json({ message: 'invalid id' });
      return;
    }

    const { text, completed, dueAt } = req.body;
    const pool = getPool();

    const [existingRows] = await pool.execute(
      'SELECT id, completed FROM todos WHERE id = ?',
      [todoId]
    );
    if (existingRows.length === 0) {
      res.status(404).json({ message: 'todo not found' });
      return;
    }

    const updates = [];
    const params = [];

    if (typeof text === 'string') {
      const trimmed = text.trim();
      if (!trimmed) {
        res.status(400).json({ message: 'text cannot be empty' });
        return;
      }
      updates.push('text = ?');
      params.push(trimmed);
    }

    if (typeof completed === 'boolean') {
      updates.push('completed = ?');
      params.push(completed ? 1 : 0);
      updates.push('completed_at = ?');
      params.push(completed ? new Date() : null);
    }

    if (dueAt !== undefined) {
      const dueDate = dueAt ? new Date(dueAt) : null;
      if (dueDate && Number.isNaN(dueDate.getTime())) {
        res.status(400).json({ message: 'invalid dueAt value' });
        return;
      }
      updates.push('due_at = ?');
      params.push(dueDate);
    }

    if (!updates.length) {
      res.status(400).json({ message: 'no updatable fields provided' });
      return;
    }

    params.push(todoId);

    await pool.execute(
      `UPDATE todos SET ${updates.join(', ')} WHERE id = ?`,
      params
    );

    const [rows] = await pool.execute(
      'SELECT id, text, completed, due_at, completed_at, created_at, updated_at FROM todos WHERE id = ?',
      [todoId]
    );

    res.json(mapRow(rows[0]));
  } catch (error) {
    next(error);
  }
}

async function deleteTodo(req, res, next) {
  try {
    const todoId = Number(req.params.id);
    if (!Number.isInteger(todoId)) {
      res.status(400).json({ message: 'invalid id' });
      return;
    }

    const pool = getPool();
    const [result] = await pool.execute('DELETE FROM todos WHERE id = ?', [todoId]);

    if (result.affectedRows === 0) {
      res.status(404).json({ message: 'todo not found' });
      return;
    }

    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

module.exports = {
  listTodos,
  createTodo,
  updateTodo,
  deleteTodo,
};

```

```javascript
const express = require('express');
const {
  listTodos,
  createTodo,
  updateTodo,
  deleteTodo,
} = require('../controllers/todoController');

const router = express.Router();

router.get('/', listTodos);
router.post('/', createTodo);
router.patch('/:id', updateTodo);
router.put('/:id', updateTodo);
router.delete('/:id', deleteTodo);

module.exports = router;

```

```javascript
const express = require('express');
const cors = require('cors');
const todoRoutes = require('./routes/todoRoutes');

function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.get('/health', (req, res) => {
    res.json({ status: 'ok' });
  });

  app.use('/api/todos', todoRoutes);

  app.use((req, res) => {
    res.status(404).json({ message: 'Not Found' });
  });

  app.use((err, req, res, next) => {
    // eslint-disable-next-line no-console
    console.error(err);
    res.status(500).json({ message: 'Internal Server Error' });
  });

  return app;
}

module.exports = { createApp };

```

```javascript
require('dotenv').config();
const { createApp } = require('./app');
const { runMigrations } = require('./db/init');

const PORT = Number(process.env.PORT) || 4000;

async function start() {
  try {
    await runMigrations();
    const app = createApp();
    app.listen(PORT, () => {
      // eslint-disable-next-line no-console
      console.log(`Server listening on port ${PORT}`);
    });
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

start();

```

```json
{
  "name": "backend",
  "version": "1.0.0",
  "description": "Todo backend server",
  "main": "src/server.js",
  "scripts": {
    "start": "node src/server.js",
    "dev": "node src/server.js"
  },
  "keywords": [
    "todo",
    "express",
    "mariadb"
  ],
  "author": "",
  "license": "ISC",
  "dependencies": {
    "cors": "^2.8.5",
    "dotenv": "^16.4.5",
    "express": "^4.19.2",
    "mysql2": "^3.11.3"
  }
}

```

```plaintext
PORT=4000
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=1234
DB_NAME=todo
DB_CONNECTION_LIMIT=10

```

```markdown
# Todo Backend (Express + MariaDB)

## Prerequisites

- Node.js 18+
- MariaDB instance with database `todo`

## Environment

1. Copy `env.example` to `.env` and update values if needed.
2. Ensure the `todo` database exists and the `root` user password matches the configured value (`1234` by default).

## Install & Run

```bash
npm install
npm run start
```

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

```

## Backend Setup
- Server startup loads environment variables, runs the MariaDB migration, then launches Express on the configured port, making sure the table exists before accepting traffic.  
```1:18:backend/src/server.js
require('dotenv').config();
const { createApp } = require('./app');
const { runMigrations } = require('./db/init');

const PORT = Number(process.env.PORT) || 4000;

async function start() {
  try {
    await runMigrations();
    const app = createApp();
    app.listen(PORT, () => {
      console.log(`Server listening on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}
```
- Core Express app enables CORS/JSON, exposes a `/health` probe, wires the todo REST routes, and standardizes 404/error handling responses.  
```1:25:backend/src/app.js
const express = require('express');
const cors = require('cors');
const todoRoutes = require('./routes/todoRoutes');

function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.get('/health', (req, res) => {
    res.json({ status: 'ok' });
  });

  app.use('/api/todos', todoRoutes);

  app.use((req, res) => {
    res.status(404).json({ message: 'Not Found' });
  });

  app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).json({ message: 'Internal Server Error' });
  });

  return app;
}
```
- MariaDB utilities create a shared promise-based pool and auto-migrate the `todos` table with due/completed timestamps and audit columns.  
```1:20:backend/src/db/init.js
const { getPool } = require('./pool');

async function runMigrations() {
  const pool = getPool();

  const createTableSql = `
    CREATE TABLE IF NOT EXISTS todos (
      id INT UNSIGNED NOT NULL AUTO_INCREMENT,
      text VARCHAR(255) NOT NULL,
      completed TINYINT(1) NOT NULL DEFAULT 0,
      due_at DATETIME NULL,
      completed_at DATETIME NULL,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      PRIMARY KEY (id)
    )
    ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `;

  await pool.execute(createTableSql);
}
```
```1:28:backend/src/db/pool.js
const mysql = require('mysql2/promise');

const {
  DB_HOST = 'localhost',
  DB_PORT = 3306,
  DB_USER = 'root',
  DB_PASSWORD = '',
  DB_NAME = 'todo',
  DB_CONNECTION_LIMIT = 10,
} = process.env;

let pool;

function getPool() {
  if (!pool) {
    pool = mysql.createPool({
      host: DB_HOST,
      port: Number(DB_PORT),
      user: DB_USER,
      password: DB_PASSWORD,
      database: DB_NAME,
      waitForConnections: true,
      connectionLimit: Number(DB_CONNECTION_LIMIT) || 10,
      namedPlaceholders: true,
    });
  }
  return pool;
}
```
- Todo controller implements list/create/update/delete with validation, partial updates, and consistent JSON mapping for the frontend.  
```1:156:backend/src/controllers/todoController.js
async function listTodos(req, res, next) {
  try {
    const pool = getPool();
    const [rows] = await pool.query(
      'SELECT id, text, completed, due_at, completed_at, created_at, updated_at FROM todos ORDER BY created_at DESC'
    );
    res.json(rows.map(mapRow));
  } catch (error) {
    next(error);
  }
}

async function createTodo(req, res, next) {
  try {
    const { text, dueAt } = req.body;
    const value = String(text || '').trim();
    if (!value) {
      res.status(400).json({ message: 'text is required' });
      return;
    }

    const pool = getPool();
    const dueDate = dueAt ? new Date(dueAt) : null;
    const [result] = await pool.execute(
      'INSERT INTO todos (text, due_at) VALUES (?, ?)',
      [value, dueDate ? dueDate : null]
    );

    const [rows] = await pool.execute(
      'SELECT id, text, completed, due_at, completed_at, created_at, updated_at FROM todos WHERE id = ?',
      [result.insertId]
    );

    res.status(201).json(mapRow(rows[0]));
  } catch (error) {
    next(error);
  }
}
```

## Next Steps
- Run `npm install` in `backend`; PowerShell’s execution policy blocked my attempt, so you may need to run it in a regular Command Prompt or adjust execution policy.
- Copy `backend/env.example` to `backend/.env`, confirm the MariaDB credentials (`todo` DB, `root`/`1234`), and adjust if needed.
- Start the server with `npm run start`; verify `GET http://localhost:4000/health`.
- Hit the REST endpoints under `/api/todos` to integrate with the frontend; let me know if you want help wiring the frontend to this API.
- Optional: install `nodemon` and change the `dev` script for auto-restarts if desired.

```javascript
require('dotenv').config();
const { createApp } = require('./app');
const { runMigrations } = require('./db/init');

const PORT = Number(process.env.PORT) || 4000;

async function start() {
  try {
    await runMigrations();
    const app = createApp();
    app.listen(PORT, () => {
      console.log(`Server listening on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}
```

```javascript
const express = require('express');
const cors = require('cors');
const todoRoutes = require('./routes/todoRoutes');

function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.get('/health', (req, res) => {
    res.json({ status: 'ok' });
  });

  app.use('/api/todos', todoRoutes);

  app.use((req, res) => {
    res.status(404).json({ message: 'Not Found' });
  });

  app.use((err, req, res, next) => {
    console.error(err);
    res.status(500).json({ message: 'Internal Server Error' });
  });

  return app;
}
```

```javascript
const { getPool } = require('./pool');

async function runMigrations() {
  const pool = getPool();

  const createTableSql = `
    CREATE TABLE IF NOT EXISTS todos (
      id INT UNSIGNED NOT NULL AUTO_INCREMENT,
      text VARCHAR(255) NOT NULL,
      completed TINYINT(1) NOT NULL DEFAULT 0,
      due_at DATETIME NULL,
      completed_at DATETIME NULL,
      created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      PRIMARY KEY (id)
    )
    ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `;

  await pool.execute(createTableSql);
}
```

```javascript
const mysql = require('mysql2/promise');

const {
  DB_HOST = 'localhost',
  DB_PORT = 3306,
  DB_USER = 'root',
  DB_PASSWORD = '',
  DB_NAME = 'todo',
  DB_CONNECTION_LIMIT = 10,
} = process.env;

let pool;

function getPool() {
  if (!pool) {
    pool = mysql.createPool({
      host: DB_HOST,
      port: Number(DB_PORT),
      user: DB_USER,
      password: DB_PASSWORD,
      database: DB_NAME,
      waitForConnections: true,
      connectionLimit: Number(DB_CONNECTION_LIMIT) || 10,
      namedPlaceholders: true,
    });
  }
  return pool;
}
```

```javascript
async function listTodos(req, res, next) {
  try {
    const pool = getPool();
    const [rows] = await pool.query(
      'SELECT id, text, completed, due_at, completed_at, created_at, updated_at FROM todos ORDER BY created_at DESC'
    );
    res.json(rows.map(mapRow));
  } catch (error) {
    next(error);
  }
}

async function createTodo(req, res, next) {
  try {
    const { text, dueAt } = req.body;
    const value = String(text || '').trim();
    if (!value) {
      res.status(400).json({ message: 'text is required' });
      return;
    }

    const pool = getPool();
    const dueDate = dueAt ? new Date(dueAt) : null;
    const [result] = await pool.execute(
      'INSERT INTO todos (text, due_at) VALUES (?, ?)',
      [value, dueDate ? dueDate : null]
    );

    const [rows] = await pool.execute(
      'SELECT id, text, completed, due_at, completed_at, created_at, updated_at FROM todos WHERE id = ?',
      [result.insertId]
    );

    res.status(201).json(mapRow(rows[0]));
  } catch (error) {
    next(error);
  }
}
```

---

**User**

db에 테이블을 구성할수 있는 sql문을 만들어줘

