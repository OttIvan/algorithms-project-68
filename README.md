# Роутер (Router)

[![hexlet-check](https://github.com/OttIvan/algorithms-project-68/actions/workflows/hexlet-check.yml/badge.svg)](https://github.com/OttIvan/algorithms-project-68/actions/workflows/hexlet-check.yml)
[![CI](https://github.com/OttIvan/algorithms-project-68/actions/workflows/ci.yml/badge.svg)](https://github.com/OttIvan/algorithms-project-68/actions/workflows/ci.yml)

Библиотека маршрутизации на JavaScript, разработанная в рамках
учебного проекта Хекслета.

Роутер сопоставляет входящие HTTP-запросы с зарегистрированными
маршрутами, возвращает обработчики и извлекает параметры URL.

Для хранения и поиска маршрутов используется префиксное дерево (Trie).

Учебный проект: https://ru.hexlet.io/programs/algorithms

## Возможности

- Статические маршруты
- Динамические маршруты
- Вложенные маршруты
- Поддержка нескольких динамических параметров
- Поддержка HTTP-методов GET, POST, PUT, DELETE
- GET по умолчанию
- Префиксное дерево (Trie)
- Рекурсивный обход дерева
- Переиспользование общих префиксов маршрутов
- Автоматическое извлечение параметров
- Сохранение порядка регистрации маршрутов
- Обратная совместимость со строковыми запросами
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

Создайте файл с расширением `.js` в корне проекта.

```javascript
import createRouter from './src/index.js';

const routes = [
  {
    path: '/courses',
    method: 'GET',
    handler: { body: 'courses' },
  },
  {
    path: '/courses',
    method: 'POST',
    handler: { body: 'created' },
  },
  {
    path: '/courses/:id',
    method: 'GET',
    handler: { body: 'course' },
  },
  {
    path: '/courses/:id',
    method: 'PUT',
    handler: { body: 'updated' },
  },
  {
    path: '/courses/:id',
    method: 'DELETE',
    handler: { body: 'deleted' },
  },
  {
    path: '/courses/:course_id/exercises/:id',
    handler: { body: 'exercise' },
  },
];

const router = createRouter(routes);
```

### HTTP-методы

| Метод  | Маршрут        | Назначение              |
| ------ | -------------- | ----------------------- |
| GET    | `/courses`     | Получение списка курсов |
| POST   | `/courses`     | Создание курса          |
| GET    | `/courses/:id` | Получение курса         |
| PUT    | `/courses/:id` | Обновление курса        |
| DELETE | `/courses/:id` | Удаление курса          |

### GET-запрос

```javascript
router.serve({
  path: '/courses',
  method: 'GET',
});

// {
//   path: '/courses',
//   method: 'GET',
//   handler: { body: 'courses' },
//   params: {}
// }
```

### POST-запрос

```javascript
router.serve({
  path: '/courses',
  method: 'POST',
});

// {
//   path: '/courses',
//   method: 'POST',
//   handler: { body: 'created' },
//   params: {}
// }
```

### PUT-запрос с динамическим параметром

```javascript
router.serve({
  path: '/courses/42',
  method: 'PUT',
});

// {
//   path: '/courses/42',
//   method: 'PUT',
//   handler: { body: 'updated' },
//   params: { id: '42' }
// }
```

### DELETE-запрос

```javascript
router.serve({
  path: '/courses/42',
  method: 'DELETE',
});

// {
//   path: '/courses/42',
//   method: 'DELETE',
//   handler: { body: 'deleted' },
//   params: { id: '42' }
// }
```

### Метод по умолчанию

Если HTTP-метод не указан, используется GET.

```javascript
router.serve({
  path: '/courses',
});

// {
//   path: '/courses',
//   method: 'GET',
//   handler: { body: 'courses' },
//   params: {}
// }
```

### Несколько динамических параметров

```javascript
router.serve({
  path: '/courses/js/exercises/42',
  method: 'GET',
});

// {
//   path: '/courses/js/exercises/42',
//   method: 'GET',
//   handler: { body: 'exercise' },
//   params: {
//     course_id: 'js',
//     id: '42'
//   }
// }
```

### Обратная совместимость

Роутер также поддерживает строковый формат запросов.

```javascript
router.serve('/courses');

// {
//   path: '/courses',
//   handler: { body: 'courses' },
//   params: {}
// }
```

### Обработка ошибок

Если маршрут с указанным путём и HTTP-методом не найден,
роутер выбрасывает исключение.

```javascript
router.serve({
  path: '/unknown',
  method: 'GET',
});

// Error: Route not found: GET /unknown
```

## Архитектура

Для хранения маршрутов используется префиксное дерево (Trie).
Каждая ветка дерева соответствует отдельному сегменту URL.

Дерево строится один раз при создании роутера.

Поиск обработчика выполняется посредством рекурсивного
обхода статических и динамических веток с учётом HTTP-метода.

Для хранения дочерних узлов используется Map,
а динамические сегменты представлены специальным ключом Symbol.

В конечных узлах хранятся зарегистрированные маршруты,
их обработчики, HTTP-методы и имена динамических параметров.

При наличии нескольких подходящих маршрутов сохраняется
исходный порядок их регистрации.

### Представление дерева

```text
/
└── courses
    ├── GET  → courses
    ├── POST → created
    └── :id
        ├── GET    → course
        ├── PUT    → updated
        ├── DELETE → deleted
        └── exercises
            └── :id
                └── GET → exercise
```

### Производительность

Общие префиксы маршрутов переиспользуются, что позволяет
избежать последовательного перебора всех зарегистрированных
маршрутов при обработке запроса.

Для статических путей поиск по дочерним узлам имеет
ожидаемую сложность O(k), где k — количество сегментов URL.

При наличии нескольких подходящих веток или обработчиков
может потребоваться дополнительный обход и сравнение маршрутов.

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

| Файл                       | Назначение                                       |
| -------------------------- | ------------------------------------------------ |
| `src/index.js`             | Публичный интерфейс роутера и обработка запросов |
| `src/trie.js`              | Построение и рекурсивный обход дерева            |
| `__tests__/router.test.js` | Автоматизированные тесты                         |
| `Makefile`                 | Команды для разработки                           |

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
| HTTP-методы            | 10/10     |
| Всего тестов           | 29/29     |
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
