const {
  generateSecret,
  validateInput,
  countBullsAndCows,
  _setSecretForTest
} = require('./script');

// --- Логика: countBullsAndCows ---
describe('countBullsAndCows', () => {
  test('обычный случай: часть быков и коров', () => {
    // 1325 vs 1234 → 1 бык (1), 2 коровы (3,2)
    expect(countBullsAndCows('1325', '1234')).toEqual({ bulls: 1, cows: 2 });
  });

  test('краевой случай: полное совпадение (4 быка, 0 коров)', () => {
    expect(countBullsAndCows('1234', '1234')).toEqual({ bulls: 4, cows: 0 });
  });

  test('случай без совпадений (0 быков, 0 коров)', () => {
    expect(countBullsAndCows('5678', '1234')).toEqual({ bulls: 0, cows: 0 });
  });

  test('только коровы, без быков', () => {
    expect(countBullsAndCows('3412', '1234')).toEqual({ bulls: 0, cows: 4 });
  });

  test('секрет с ведущим нулём', () => {
    expect(countBullsAndCows('0123', '0123')).toEqual({ bulls: 4, cows: 0 });
  });
});

// --- Некорректные входные данные ---
describe('validateInput — некорректные данные', () => {
  test('пустая строка', () => {
    expect(validateInput('')).toBe('Введите 4 цифры');
  });

  test('буквы вместо цифр', () => {
    expect(validateInput('abcd')).toBe('Разрешены только цифры');
  });

  test('неверная длина', () => {
    expect(validateInput('123')).toBe('Нужно ровно 4 цифры');
  });

  test('повторяющиеся цифры', () => {
    expect(validateInput('1123')).toBe('Цифры не должны повторяться');
  });
});

// --- Корректный ввод и генерация ---
describe('validateInput и generateSecret', () => {
  test('корректный ввод возвращает null', () => {
    expect(validateInput('1234')).toBeNull();
  });

  test('generateSecret возвращает 4 уникальные цифры', () => {
    const s = generateSecret();
    expect(s).toHaveLength(4);
    expect(s).toMatch(/^\d{4}$/);
    expect(new Set(s).size).toBe(4);
  });
});

// --- Сценарий с состоянием секрета ---
describe('сценарий с подстановкой секрета', () => {
  test('countBullsAndCows использует текущий secret по умолчанию', () => {
    _setSecretForTest('5678');
    expect(countBullsAndCows('5678')).toEqual({ bulls: 4, cows: 0 });
    expect(countBullsAndCows('1234')).toEqual({ bulls: 0, cows: 0 });
  });
});