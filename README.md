# Роутер (Router)

[![hexlet-check](https://github.com/OttIvan/algorithms-project-68/actions/workflows/hexlet-check.yml/badge.svg)](https://github.com/OttIvan/algorithms-project-68/actions/workflows/hexlet-check.yml)
[![CI](https://github.com/OttIvan/algorithms-project-68/actions/workflows/ci.yml/badge.svg)](https://github.com/OttIvan/algorithms-project-68/actions/workflows/ci.yml)

Библиотека маршрутизации на JavaScript, разработанная в рамках
учебного проекта Хекслета.

Роутер сопоставляет входящие запросы с зарегистрированными
маршрутами, возвращает обработчики и извлекает параметры URL.

Учебный проект: https://ru.hexlet.io/programs/algorithms

## Возможности

- Статические маршруты
- Динамические маршруты
- Вложенные маршруты
- Поддержка нескольких параметров маршрута
- Сопоставление через регулярные выражения
- Автоматическое извлечение параметров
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

### Несколько параметров

```javascript
router.serve('/courses/js/exercises/42');

// {
//   path: '/courses/js/exercises/42',
//   handler: { body: 'exercise' },
//   params: { course_id: 'js', id: '42' }
// }
```

### Несуществующий маршрут

```javascript
router.serve('/unknown');

// Error: Route not found: /unknown
```

## Команды разработчика

| Команда              | Описание                   |
| -------------------- | -------------------------- |
| `make install`       | Установка зависимостей     |
| `make test`          | Запуск тестов              |
| `make lint`          | Проверка качества кода     |
| `make lint-fix`      | Автоматическое исправление |
| `make test-coverage` | Проверка покрытия кода     |

## Тестирование

Для тестирования используется Vitest.

Текущие локальные результаты:

- 13 успешно пройденных тестов
- 100% покрытие кода
- 0 ошибок линтера
- 0 предупреждений линтера

## Автоматические проверки

GitHub Actions запускает тестирование и проверку
качества кода при отправке изменений в репозиторий.

Официальная автопроверка Хекслета выполняется
через `.github/workflows/hexlet-check.yml`.

## О Хекслете

[Хекслет](https://ru.hexlet.io/) — школа программирования
с практическими учебными проектами.
