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

