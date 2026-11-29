# Роутер (Router)

[![hexlet-check](https://github.com/OttIvan/algorithms-project-68/actions/workflows/hexlet-check.yml/badge.svg)](https://github.com/OttIvan/algorithms-project-68/actions/workflows/hexlet-check.yml)
[![CI](https://github.com/OttIvan/algorithms-project-68/actions/workflows/ci.yml/badge.svg)](https://github.com/OttIvan/algorithms-project-68/actions/workflows/ci.yml)

Библиотека маршрутизации на JavaScript, разработанная в рамках
учебного проекта Хекслета.

Роутер сопоставляет входящие HTTP-запросы с зарегистрированными
маршрутами, возвращает обработчики и извлекает параметры URL.

Для хранения и поиска маршрутов используется префиксное дерево (Trie).
Поддерживаются HTTP-методы, пользовательские регулярные выражения
и нормализация путей.

## Возможности

- Статические маршруты
- Динамические маршруты
- Вложенные маршруты
- Поддержка нескольких динамических параметров
- Поддержка HTTP-методов
- GET по умолчанию
- Пользовательские ограничители динамических параметров
- Проверка параметров регулярными выражениями
- Префиксное дерево (Trie)
- Рекурсивный обход дерева
- Переиспользование общих префиксов маршрутов
- Автоматическое извлечение параметров
- Сохранение порядка регистрации маршрутов
- Нормализация путей
- Поддержка путей без начального и завершающего слеша
- Прямой вызов функции маршрутизации
- Создание переиспользуемого экземпляра роутера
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

Библиотека поддерживает два формата работы:

1. Прямой вызов функции с маршрутами и запросом.
2. Создание экземпляра роутера для обработки нескольких запросов.

### Прямой вызов

```javascript
import serve from './src/index.js';

const routes = [
  {
    path: '/courses',
    handler: { body: 'courses' },
  },
  {
    path: '/courses/:id',
    handler: { body: 'course' },
  },
];

const result = serve(routes, {
  path: '/courses/42',
  method: 'GET',
});

console.log(result);

// {
//   path: '/courses/42',
//   method: 'GET',
//   handler: { body: 'course' },
//   params: { id: '42' }
// }
```

### Создание экземпляра роутера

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
    constraints: {
      course_id: '^[a-z]+$',
      id: '^\\d+$',
    },
  },
];

const router = createRouter(routes);
```

### Статический маршрут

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

### Динамический маршрут

```javascript
router.serve({
  path: '/courses/js',
  method: 'GET',
});

// {
//   path: '/courses/js',
//   method: 'GET',
//   handler: { body: 'course' },
//   params: { id: 'js' }
// }
```

## HTTP-методы

Роутер позволяет регистрировать несколько обработчиков
для одного пути с различными HTTP-методами.

| Метод  | Маршрут        | Назначение              |
| ------ | -------------- | ----------------------- |
| GET    | `/courses`     | Получение списка курсов |
| POST   | `/courses`     | Создание курса          |
| GET    | `/courses/:id` | Получение курса         |
| PUT    | `/courses/:id` | Обновление курса        |
| DELETE | `/courses/:id` | Удаление курса          |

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

### PUT-запрос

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

## Ограничители (Constraints)

Ограничители позволяют задавать пользовательские регулярные
выражения для динамических параметров маршрутов.

Для этого используется свойство `constraints`.

Пользовательские регулярные выражения передаются в RegExp
без изменения и без автоматического добавления символов
начала и конца строки.

Если необходимо проверить весь динамический сегмент,
следует явно использовать символы `^` и `$`.

Если ограничитель не указан, используется стандартное
регулярное выражение `^\w+$`.

### Примеры ограничителей

| Регулярное выражение | Назначение                                                 | Пример     |
| -------------------- | ---------------------------------------------------------- | ---------- |
| `^\w+$`              | Стандартный ограничитель                                   | php_trees  |
| `^\d+$`              | Только цифры                                               | 42         |
| `^[a-z]+$`           | Строчные латинские буквы                                   | javascript |
| `^[A-Z]+$`           | Заглавные латинские буквы                                  | PHP        |
| `^[a-z-]+$`          | Буквы и дефисы                                             | php-trees  |
| `^\d{4}$`            | Ровно четыре цифры                                         | 2026       |
| `.`                  | Наличие совпадения с любым символом, кроме перевода строки | id         |

### Маршруты с различными ограничителями

```javascript
import serve from './src/index.js';

const routes = [
  {
    path: '/users/:id',
    handler: { body: 'user by id' },
    constraints: {
      id: '^\\d+$',
    },
  },
  {
    path: '/users/:name',
    handler: { body: 'user by name' },
    constraints: {
      name: '^[a-z]+$',
    },
  },
];

serve(routes, {
  path: '/users/42',
});

// {
//   path: '/users/42',
//   method: 'GET',
//   handler: { body: 'user by id' },
//   params: { id: '42' }
// }

serve(routes, {
  path: '/users/john',
});

// {
//   path: '/users/john',
//   method: 'GET',
//   handler: { body: 'user by name' },
//   params: { name: 'john' }
// }
```

### Несколько ограничителей

```javascript
import serve from './src/index.js';

const routes = [
  {
    path: '/courses/:course_id/exercises/:id',
    handler: { body: 'exercise' },
    constraints: {
      course_id: '^[a-z]+$',
      id: '^\\d+$',
    },
  },
];

serve(routes, {
  path: '/courses/js/exercises/42',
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

### Пользовательские регулярные выражения

```javascript
import serve from './src/index.js';

const routes = [
  {
    path: 'api/:id/:name/risc-v',
    handler: { body: 'handler' },
    constraints: {
      id: '.',
      name: '^[a-z]+$',
    },
  },
];

serve(routes, {
  path: 'api/id/names/risc-v',
});

// {
//   path: 'api/id/names/risc-v',
//   method: 'GET',
//   handler: { body: 'handler' },
//   params: {
//     id: 'id',
//     name: 'names'
//   }
// }
```

Регулярное выражение `.` допускает частичное совпадение.
При этом в результат записывается полное значение
динамического параметра.

### Несоответствие ограничителю

```javascript
import serve from './src/index.js';

const routes = [
  {
    path: '/users/:id',
    handler: { body: 'user' },
    constraints: {
      id: '^\\d+$',
    },
  },
];

serve(routes, {
  path: '/users/42abc',
});

// Error: Route not found: GET /users/42abc
```

## Нормализация путей

Роутер поддерживает пути с начальным и завершающим слешем,
а также без них.

При разбиении пути на сегменты пустые элементы удаляются.
Исходный путь запроса сохраняется в результате.

Следующие пути сопоставляются с одним маршрутом:

- `/users/42`
- `users/42`
- `/users/42/`
- `users/42/`

Нормализация применяется как к зарегистрированным маршрутам,
так и к входящим запросам.

### Пример

```javascript
import serve from './src/index.js';

const routes = [
  {
    path: '/users/long/:id',
    method: 'POST',
    handler: { body: 'handler1' },
    constraints: {
      id: '^\\d+$',
    },
  },
];

serve(routes, {
  path: 'users/long/1',
  method: 'POST',
});

// {
//   path: 'users/long/1',
//   method: 'POST',
//   handler: { body: 'handler1' },
//   params: { id: '1' }
// }
```

## Обратная совместимость

Роутер поддерживает строковый формат запросов
при использовании экземпляра роутера.

```javascript
import createRouter from './src/index.js';

const router = createRouter([
  {
    path: '/courses',
    handler: { body: 'courses' },
  },
]);

router.serve('/courses');

// {
//   path: '/courses',
//   handler: { body: 'courses' },
//   params: {}
// }
```

Для строковых запросов используется метод GET,
а свойство `method` не включается в результат.

## Обработка ошибок

Если маршрут с указанным путём, HTTP-методом
и ограничителями не найден, роутер выбрасывает исключение.

```javascript
router.serve({
  path: '/unknown',
  method: 'GET',
});

// Error: Route not found: GET /unknown
```

## Архитектура

Для хранения маршрутов используется префиксное дерево (Trie).
Каждый переход между узлами соответствует отдельному сегменту URL.

Дерево строится при создании роутера.

При использовании экземпляра роутера построенное дерево
переиспользуется для обработки последующих запросов.

При прямом вызове функции дерево создаётся для текущего запроса.

Поиск обработчика выполняется посредством рекурсивного
обхода статических и динамических веток с учётом HTTP-методов
и пользовательских ограничителей.

Статические и динамические дочерние узлы хранятся
в отдельных коллекциях Map.

Для каждой динамической ветки создаётся регулярное выражение.
Ветки с одинаковыми ограничителями переиспользуются.

В конечных узлах хранятся:

- Обработчики маршрутов
- HTTP-методы
- Имена динамических параметров
- Исходные индексы маршрутов

При наличии нескольких подходящих маршрутов сохраняется
исходный порядок их регистрации.

### Представление дерева

```text
/
├── courses
│   ├── GET  → courses
│   ├── POST → created
│   └── :id (^\w+$)
│       ├── GET    → course
│       ├── PUT    → updated
│       └── DELETE → deleted
└── users
    ├── :id (^\d+$)
    │   └── GET → user by id
    └── :name (^[a-z]+$)
        └── GET → user by name
```

### Производительность

Общие префиксы маршрутов переиспользуются, что позволяет
избежать последовательного перебора всех зарегистрированных
маршрутов во многих сценариях поиска.

При отсутствии конкурирующих динамических веток и множества
обработчиков ожидаемая сложность поиска по статическим
сегментам составляет O(k), где k — количество сегментов URL.

При наличии нескольких подходящих веток может потребоваться
дополнительный обход дерева и проверка регулярных выражений.

Регулярные выражения создаются при построении дерева.

Использование экземпляра роутера позволяет избежать
повторного построения дерева для каждого запроса.

## Структура проекта

```text
.
├── .github/
│   └── workflows/
│       ├── ci.yml
│       ├── hexlet-check.yml
│       └── README.md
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

| Файл                       | Назначение                                              |
| -------------------------- | ------------------------------------------------------- |
| `src/index.js`             | Публичный интерфейс роутера и обработка запросов        |
| `src/trie.js`              | Построение дерева, нормализация путей и поиск маршрутов |
| `__tests__/router.test.js` | Автоматизированные тесты                                |
| `Makefile`                 | Команды для разработки                                  |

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

| Проверка                       | Результат |
| ------------------------------ | --------- |
| Статические маршруты           | 6/6       |
| Динамические маршруты          | 8/8       |
| Префиксное дерево              | 6/6       |
| HTTP-методы                    | 10/10     |
| Ограничители                   | 12/12     |
| Нормализация путей             | 3/3       |
| Публичный интерфейс            | 2/2       |
| Сценарии автопроверки Хекслета | 8/8       |
| Всего тестов                   | 55/55     |
| Покрытие инструкций            | 100%      |
| Покрытие ветвлений             | 100%      |
| Покрытие функций               | 100%      |
| Покрытие строк                 | 100%      |
| Ошибки линтера                 | 0         |
| Предупреждения линтера         | 0         |

Дополнительно проверяется корректность поиска среди 1000 маршрутов.

Регрессионные тесты проверяют обработку путей без слешей,
публичный интерфейс и пользовательские регулярные выражения.

## Автоматические проверки

GitHub Actions автоматически запускает:

- Установку зависимостей
- Проверку качества кода
- Проверку форматирования
- Запуск автоматизированных тестов
- Сбор отчёта о покрытии кода

Официальная автопроверка Хекслета выполняется через
`.github/workflows/hexlet-check.yml`.

## Лицензия

ISC

## О Хекслете

[Хекслет](https://ru.hexlet.io/) — школа программирования
с практическими учебными проектами.
