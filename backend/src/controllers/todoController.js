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

