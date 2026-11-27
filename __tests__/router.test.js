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
  {
    path: '/courses/:id',
    handler: { body: 'course' },
  },
  {
    path: '/courses/:course_id/exercises/:id',
    handler: { body: 'exercise' },
  },
  {
    path: '/:lang/about',
    handler: { body: 'about' },
  },
];

const router = createRouter(routes);

describe('Static routes', () => {
  test('finds the root route', () => {
    expect(router.serve('/')).toEqual({
      path: '/',
      handler: { body: 'home' },
      params: {},
    });
  });

  test('finds a static route', () => {
    expect(router.serve('/courses')).toEqual({
      path: '/courses',
      handler: { body: 'courses' },
      params: {},
    });
  });

  test('finds a nested route', () => {
    expect(router.serve('/courses/basics')).toEqual({
      path: '/courses/basics',
      handler: { body: 'basics' },
      params: {},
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

describe('Dynamic routes', () => {
  test('matches a dynamic route', () => {
    expect(router.serve('/courses/php_trees')).toEqual({
      path: '/courses/php_trees',
      handler: { body: 'course' },
      params: { id: 'php_trees' },
    });
  });

  test('extracts multiple parameters', () => {
    expect(router.serve('/courses/js/exercises/42')).toEqual({
      path: '/courses/js/exercises/42',
      handler: { body: 'exercise' },
      params: {
        course_id: 'js',
        id: '42',
      },
    });
  });

  test('matches a parameter at the beginning', () => {
    expect(router.serve('/en/about')).toEqual({
      path: '/en/about',
      handler: { body: 'about' },
      params: { lang: 'en' },
    });
  });

  test('does not match an empty parameter', () => {
    expect(() => router.serve('/courses/')).toThrow();
  });

  test('does not match extra path segments', () => {
    expect(() => router.serve('/courses/js/unknown')).toThrow();
  });

  test('does not match invalid parameter characters', () => {
    expect(() => router.serve('/courses/php-trees')).toThrow();
  });

  test('treats regex characters in static paths literally', () => {
    const customRouter = createRouter([
      {
        path: '/file.json',
        handler: { body: 'file' },
      },
    ]);

    expect(customRouter.serve('/file.json')).toEqual({
      path: '/file.json',
      handler: { body: 'file' },
      params: {},
    });

    expect(() => customRouter.serve('/fileXjson')).toThrow();
  });
});
describe('Prefix tree', () => {
  test('supports routes with a shared prefix', () => {
    expect(router.serve('/courses').handler).toEqual({
      body: 'courses',
    });

    expect(router.serve('/courses/basics').handler).toEqual({
      body: 'basics',
    });
  });

  test('rejects an intermediate tree node', () => {
    expect(() => router.serve('/courses/js/exercises')).toThrow();
  });

  test('supports different parameter names', () => {
    const customRouter = createRouter([
      {
        path: '/users/:id/profile',
        handler: { body: 'profile' },
      },
      {
        path: '/users/:name/settings',
        handler: { body: 'settings' },
      },
    ]);

    expect(customRouter.serve('/users/42/profile').params).toEqual({ id: '42' });

    expect(customRouter.serve('/users/john/settings').params).toEqual({ name: 'john' });
  });

  test('preserves the original route order', () => {
    const customRouter = createRouter([
      {
        path: '/users/:id',
        handler: { body: 'dynamic' },
      },
      {
        path: '/users/admin',
        handler: { body: 'static' },
      },
    ]);

    expect(customRouter.serve('/users/admin')).toEqual({
      path: '/users/admin',
      handler: { body: 'dynamic' },
      params: { id: 'admin' },
    });
  });

  test('finds an alternative matching branch', () => {
    const customRouter = createRouter([
      {
        path: '/users/admin/settings',
        handler: { body: 'settings' },
      },
      {
        path: '/users/:id/profile',
        handler: { body: 'profile' },
      },
    ]);

    expect(customRouter.serve('/users/admin/profile')).toEqual({
      path: '/users/admin/profile',
      handler: { body: 'profile' },
      params: { id: 'admin' },
    });
  });

  test('handles a large number of routes', () => {
    const manyRoutes = Array.from({ length: 1000 }, (_, index) => ({
      path: `/pages/page_${index}`,
      handler: { body: index },
    }));

    const customRouter = createRouter(manyRoutes);

    expect(customRouter.serve('/pages/page_999').handler).toEqual({ body: 999 });
  });
});
