import Database from 'better-sqlite3';

const db = new Database('database.sqlite');

// Создание таблиц (из задания)
db.exec(`
  CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    type TEXT NOT NULL CHECK(type IN ('income', 'expense'))
  );

  CREATE TABLE IF NOT EXISTS transactions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    amount REAL NOT NULL,
    category_id INTEGER NOT NULL,
    date TEXT NOT NULL,
    comment TEXT,
    FOREIGN KEY (category_id) REFERENCES categories(id)
  );
`);

// Добавление стартовых категорий, если таблица пуста
const count = db.prepare('SELECT COUNT(*) as count FROM categories').get();
if (count.count === 0) {
  const insert = db.prepare('INSERT INTO categories (name, type) VALUES (?, ?)');
  insert.run('Зарплата', 'income');
  insert.run('Еда', 'expense');
  insert.run('Транспорт', 'expense');
}

export default db;