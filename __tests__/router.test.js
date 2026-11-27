import { describe, expect, test } from 'vitest';
import createRouter from '../src/index.js';

const routes = [
  {
    path: '/',
    handler: { body: 'home' },
  },
  {
    path: '/courses',
    handler: { body: 'courses' },
  },
  {
    path: '/courses/basics',
    handler: { body: 'basics' },
  },
];

describe('Static routes', () => {
  const router = createRouter(routes);

  test('finds the root route', () => {
    expect(router.serve('/')).toEqual({ body: 'home' });
  });

  test('finds a static route', () => {
    expect(router.serve('/courses')).toEqual({
      body: 'courses',
    });
  });

  test('finds a nested route', () => {
    expect(router.serve('/courses/basics')).toEqual({
      body: 'basics',
    });
  });

  test('throws an error for an unknown route', () => {
    expect(() => router.serve('/unknown')).toThrow();
  });

  test('does not match a partial path', () => {
    expect(() => router.serve('/course')).toThrow();
  });

  test('handles an empty list of routes', () => {
    const emptyRouter = createRouter([]);

    expect(() => emptyRouter.serve('/')).toThrow();
  });
});
