# Роутер (Router)

[![hexlet-check](https://github.com/OttIvan/algorithms-project-68/actions/workflows/hexlet-check.yml/badge.svg)](https://github.com/OttIvan/algorithms-project-68/actions/workflows/hexlet-check.yml)
[![CI](https://github.com/OttIvan/algorithms-project-68/actions/workflows/ci.yml/badge.svg)](https://github.com/OttIvan/algorithms-project-68/actions/workflows/ci.yml)

Библиотека маршрутизации на JavaScript, разработанная в рамках
учебного проекта Хекслета.

Роутер сопоставляет входящие запросы с зарегистрированными
маршрутами, возвращает обработчики и извлекает параметры URL.

Для хранения и поиска маршрутов используется префиксное дерево (Trie).

Учебный проект: https://ru.hexlet.io/programs/algorithms

## Возможности

- Статические маршруты
- Динамические маршруты
- Вложенные маршруты
- Поддержка нескольких параметров маршрута
- Префиксное дерево (Trie)
- Рекурсивный обход дерева
- Переиспользование общих префиксов маршрутов
- Автоматическое извлечение параметров
- Сохранение порядка регистрации маршрутов
- Обработка несуществующих маршрутов
- Автоматизированное тестирование

## Стек технологий

- JavaScript (ES Modules)
- Node.js
- npm
- Vitest
- Oxlint
- Oxfmt
- GitHub Actions

## Требования

- Node.js 24
- npm
- Git
- Make (для использования команд Makefile)

## Установка

```bash
git clone https://github.com/OttIvan/algorithms-project-68.git
cd algorithms-project-68
make install
```

## Использование

```javascript
import createRouter from '@hexlet/code';

const routes = [
  {
    path: '/courses',
    handler: { body: 'courses' },
  },
  {
    path: '/courses/:id',
    handler: { body: 'course' },
  },
  {
    path: '/courses/:course_id/exercises/:id',
    handler: { body: 'exercise' },
  },
];

const router = createRouter(routes);
```

### Статический маршрут

```javascript
router.serve('/courses');

// {
//   path: '/courses',
//   handler: { body: 'courses' },
//   params: {}
// }
```

### Динамический маршрут

```javascript
router.serve('/courses/js');

// {
//   path: '/courses/js',
//   handler: { body: 'course' },
//   params: { id: 'js' }
// }
```

### Несколько динамических параметров

```javascript
router.serve('/courses/js/exercises/42');

// {
//   path: '/courses/js/exercises/42',
//   handler: { body: 'exercise' },
//   params: {
//     course_id: 'js',
//     id: '42'
//   }
// }
```

### Несуществующий маршрут

```javascript
router.serve('/unknown');

// Error: Route not found: /unknown
```

## Архитектура

Для хранения маршрутов используется префиксное дерево (Trie).
Каждая ветка дерева соответствует отдельному сегменту URL.

Дерево строится один раз при создании роутера.
Поиск обработчика выполняется посредством рекурсивного
обхода статических и динамических веток.

Для хранения дочерних узлов используется Map,
а динамические сегменты представлены специальным ключом Symbol.

Общие префиксы маршрутов переиспользуются, что позволяет
избежать последовательного перебора всех зарегистрированных
маршрутов при обработке запроса.

### Представление дерева

```text
/
└── courses
    ├── basics
    └── :course_id
        └── exercises
            └── :id
```

### Производительность

Для статических маршрутов ожидаемая сложность поиска
составляет O(k), где k — количество сегментов URL.

При наличии нескольких подходящих динамических и статических
веток может потребоваться дополнительный обход дерева.

## Структура проекта

```text
.
├── .github/
│   └── workflows/
│       ├── ci.yml
│       └── hexlet-check.yml
├── __tests__/
│   └── router.test.js
├── src/
│   ├── index.js
│   └── trie.js
├── .gitignore
├── .oxfmtignore
├── .oxfmtrc.json
├── Makefile
├── package.json
├── package-lock.json
└── README.md
```

### Основные модули

| Файл                       | Назначение                            |
| -------------------------- | ------------------------------------- |
| `src/index.js`             | Публичный интерфейс роутера           |
| `src/trie.js`              | Построение и рекурсивный обход дерева |
| `__tests__/router.test.js` | Автоматизированные тесты              |
| `Makefile`                 | Команды для разработки                |

## Команды разработчика

| Команда              | Описание                   |
| -------------------- | -------------------------- |
| `make install`       | Установка зависимостей     |
| `make test`          | Запуск тестов              |
| `make lint`          | Проверка качества кода     |
| `make lint-fix`      | Автоматическое исправление |
| `make test-coverage` | Проверка покрытия кода     |

Также можно использовать команды npm:

```bash
npm ci
npm test
npm run test:watch
npm run lint
npm run lint:fix
npm run test:coverage
```

## Тестирование

Для тестирования используется Vitest.

Текущие результаты локальных проверок:

| Проверка               | Результат |
| ---------------------- | --------- |
| Статические маршруты   | 6/6       |
| Динамические маршруты  | 7/7       |
| Префиксное дерево      | 6/6       |
| Всего тестов           | 19/19     |
| Покрытие инструкций    | 100%      |
| Покрытие ветвлений     | 100%      |
| Покрытие функций       | 100%      |
| Покрытие строк         | 100%      |
| Ошибки линтера         | 0         |
| Предупреждения линтера | 0         |

Дополнительно проверяется корректность поиска среди 1000 маршрутов.

## Автоматические проверки

GitHub Actions автоматически запускает:

- Установку зависимостей
- Проверку качества кода
- Проверку форматирования
- Запуск автоматизированных тестов
- Проверку покрытия кода

Официальная автопроверка Хекслета выполняется через
`.github/workflows/hexlet-check.yml`.

## Лицензия

ISC

## О Хекслете

[Хекслет](https://ru.hexlet.io/) — школа программирования
с практическими учебными проектами.
