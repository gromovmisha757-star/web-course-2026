import Database from 'better-sqlite3';
import path from 'path';

const dbPath = path.join(process.cwd(), 'zen-money.db');
const db = new Database(dbPath);

db.exec(`
  CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    type TEXT NOT NULL
  );
  
  CREATE TABLE IF NOT EXISTS transactions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    amount REAL NOT NULL,
    category_id INTEGER NOT NULL,
    date TEXT NOT NULL,
    comment TEXT,
    FOREIGN KEY(category_id) REFERENCES categories(id)
  );
`);

const count = db.prepare('SELECT COUNT(*) as count FROM categories').get();
if (count.count === 0) {
  db.exec(`
    INSERT INTO categories (name, type) VALUES ('Еда', 'expense');
    INSERT INTO categories (name, type) VALUES ('Зарплата', 'income');
    INSERT INTO categories (name, type) VALUES ('Развлечения', 'expense');
  `);
}

export default db;