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
    const customRouter = createRouter([
      {
        path: '/courses/:id',
        handler: { body: 'course' },
      },
    ]);

    expect(() => customRouter.serve('/courses/')).toThrow();
  });

  test('matches a static route with a trailing slash', () => {
    expect(router.serve('/courses/')).toEqual({
      path: '/courses/',
      handler: { body: 'courses' },
      params: {},
    });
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
describe('HTTP methods', () => {
  const httpRouter = createRouter([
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
      path: '/about',
      handler: { body: 'about' },
    },
  ]);

  test('matches a GET request', () => {
    expect(
      httpRouter.serve({
        path: '/courses',
        method: 'GET',
      }),
    ).toEqual({
      path: '/courses',
      method: 'GET',
      handler: { body: 'courses' },
      params: {},
    });
  });

  test('matches a POST request', () => {
    expect(
      httpRouter.serve({
        path: '/courses',
        method: 'POST',
      }),
    ).toEqual({
      path: '/courses',
      method: 'POST',
      handler: { body: 'created' },
      params: {},
    });
  });

  test('matches a PUT request with parameters', () => {
    expect(
      httpRouter.serve({
        path: '/courses/42',
        method: 'PUT',
      }),
    ).toEqual({
      path: '/courses/42',
      method: 'PUT',
      handler: { body: 'updated' },
      params: { id: '42' },
    });
  });

  test('matches a DELETE request with parameters', () => {
    expect(
      httpRouter.serve({
        path: '/courses/42',
        method: 'DELETE',
      }),
    ).toEqual({
      path: '/courses/42',
      method: 'DELETE',
      handler: { body: 'deleted' },
      params: { id: '42' },
    });
  });

  test('uses GET as the default route method', () => {
    expect(
      httpRouter.serve({
        path: '/about',
        method: 'GET',
      }),
    ).toEqual({
      path: '/about',
      method: 'GET',
      handler: { body: 'about' },
      params: {},
    });
  });

  test('uses GET as the default request method', () => {
    expect(
      httpRouter.serve({
        path: '/courses',
      }),
    ).toEqual({
      path: '/courses',
      method: 'GET',
      handler: { body: 'courses' },
      params: {},
    });
  });

  test('throws for an unsupported method', () => {
    expect(() =>
      httpRouter.serve({
        path: '/courses',
        method: 'DELETE',
      }),
    ).toThrow();
  });

  test('throws for an unknown path', () => {
    expect(() =>
      httpRouter.serve({
        path: '/unknown',
        method: 'GET',
      }),
    ).toThrow();
  });

  test('supports legacy string requests', () => {
    expect(httpRouter.serve('/courses')).toEqual({
      path: '/courses',
      handler: { body: 'courses' },
      params: {},
    });
  });

  test('matches an alternative branch by method', () => {
    const customRouter = createRouter([
      {
        path: '/users/admin',
        method: 'GET',
        handler: { body: 'admin' },
      },
      {
        path: '/users/:id',
        method: 'DELETE',
        handler: { body: 'deleted' },
      },
    ]);

    expect(
      customRouter.serve({
        path: '/users/admin',
        method: 'DELETE',
      }),
    ).toEqual({
      path: '/users/admin',
      method: 'DELETE',
      handler: { body: 'deleted' },
      params: { id: 'admin' },
    });
  });
});
describe('Route constraints', () => {
  const constrainedRouter = createRouter([
    {
      path: '/courses/:course_id/exercises/:id',
      handler: { body: 'exercise' },
      constraints: {
        id: '\\d+',
        course_id: '^[a-z]+$',
      },
    },
    {
      path: '/users/:id',
      handler: { body: 'user by id' },
      constraints: { id: '\\d+' },
    },
    {
      path: '/users/:name',
      handler: { body: 'user by name' },
      constraints: { name: '[a-z]+' },
    },
    {
      path: '/posts/:slug',
      handler: { body: 'post' },
      constraints: { slug: '[a-z-]+' },
    },
    {
      path: '/archive/:year',
      handler: { body: 'archive' },
      constraints: { year: '\\d{4}' },
    },
  ]);

  test('matches a numeric constraint', () => {
    expect(
      constrainedRouter.serve({
        path: '/users/42',
      }),
    ).toEqual({
      path: '/users/42',
      method: 'GET',
      handler: { body: 'user by id' },
      params: { id: '42' },
    });
  });

  test('matches multiple constraints', () => {
    expect(
      constrainedRouter.serve({
        path: '/courses/js/exercises/1',
      }),
    ).toEqual({
      path: '/courses/js/exercises/1',
      method: 'GET',
      handler: { body: 'exercise' },
      params: {
        course_id: 'js',
        id: '1',
      },
    });
  });

  test('rejects an invalid numeric parameter', () => {
    expect(() =>
      constrainedRouter.serve({
        path: '/courses/js/exercises/abc',
      }),
    ).toThrow();
  });

  test('rejects an invalid alphabetic parameter', () => {
    expect(() =>
      constrainedRouter.serve({
        path: '/courses/JS42/exercises/1',
      }),
    ).toThrow();
  });

  test('selects a route by its constraint', () => {
    expect(
      constrainedRouter.serve({
        path: '/users/john',
      }),
    ).toEqual({
      path: '/users/john',
      method: 'GET',
      handler: { body: 'user by name' },
      params: { name: 'john' },
    });
  });

  test('supports explicitly anchored constraints', () => {
    const customRouter = createRouter([
      {
        path: '/users/:id',
        handler: { body: 'user' },
        constraints: { id: '^\\d+$' },
      },
    ]);

    expect(() =>
      customRouter.serve({
        path: '/users/42abc',
      }),
    ).toThrow();

    expect(
      customRouter.serve({
        path: '/users/42',
      }).params,
    ).toEqual({ id: '42' });
  });

  test('supports custom characters in parameters', () => {
    expect(
      constrainedRouter.serve({
        path: '/posts/php-trees',
      }),
    ).toEqual({
      path: '/posts/php-trees',
      method: 'GET',
      handler: { body: 'post' },
      params: { slug: 'php-trees' },
    });
  });

  test('supports fixed-length constraints', () => {
    expect(
      constrainedRouter.serve({
        path: '/archive/2026',
      }).params,
    ).toEqual({ year: '2026' });

    expect(() =>
      constrainedRouter.serve({
        path: '/archive/26',
      }),
    ).toThrow();
  });

  test('uses default constraints for other parameters', () => {
    const customRouter = createRouter([
      {
        path: '/courses/:name/exercises/:id',
        handler: { body: 'exercise' },
        constraints: { id: '\\d+' },
      },
    ]);

    expect(
      customRouter.serve({
        path: '/courses/php_trees/exercises/42',
      }).params,
    ).toEqual({
      name: 'php_trees',
      id: '42',
    });
  });

  test('supports constraints with HTTP methods', () => {
    const customRouter = createRouter([
      {
        path: '/users/:id',
        method: 'PUT',
        handler: { body: 'updated' },
        constraints: { id: '\\d+' },
      },
    ]);

    expect(
      customRouter.serve({
        path: '/users/42',
        method: 'PUT',
      }),
    ).toEqual({
      path: '/users/42',
      method: 'PUT',
      handler: { body: 'updated' },
      params: { id: '42' },
    });

    expect(() =>
      customRouter.serve({
        path: '/users/abc',
        method: 'PUT',
      }),
    ).toThrow();
  });

  test('preserves route order with overlapping constraints', () => {
    const customRouter = createRouter([
      {
        path: '/users/:id',
        handler: { body: 'first' },
        constraints: { id: '\\d+' },
      },
      {
        path: '/users/:value',
        handler: { body: 'second' },
      },
    ]);

    expect(
      customRouter.serve({
        path: '/users/42',
      }).handler,
    ).toEqual({ body: 'first' });
  });

  test('finds alternative branches with constraints', () => {
    const customRouter = createRouter([
      {
        path: '/users/:id/profile',
        handler: { body: 'profile' },
        constraints: { id: '\\d+' },
      },
      {
        path: '/users/:value/settings',
        handler: { body: 'settings' },
      },
    ]);

    expect(
      customRouter.serve({
        path: '/users/42/settings',
      }).handler,
    ).toEqual({ body: 'settings' });
  });
});
describe('Path normalization', () => {
  const customRouter = createRouter([
    {
      path: '/users/long/:id',
      method: 'POST',
      handler: { body: 'handler1' },
      constraints: { id: '\\d+' },
    },
    {
      path: '/api/:id/:uid',
      method: 'PUT',
      handler: { body: 'handler5' },
    },
  ]);

  test('supports a path without a leading slash', () => {
    expect(
      customRouter.serve({
        path: 'users/long/1',
        method: 'POST',
      }),
    ).toEqual({
      path: 'users/long/1',
      method: 'POST',
      handler: { body: 'handler1' },
      params: { id: '1' },
    });
  });

  test('supports a path with a trailing slash', () => {
    expect(
      customRouter.serve({
        path: 'api/v1/Risc/',
        method: 'PUT',
      }).params,
    ).toEqual({
      id: 'v1',
      uid: 'Risc',
    });
  });

  test('supports route definitions without leading slashes', () => {
    const router = createRouter([
      {
        path: 'users/:id',
        handler: { body: 'user' },
      },
    ]);

    expect(
      router.serve({
        path: '/users/42',
      }).params,
    ).toEqual({ id: '42' });
  });
});
describe('Public API', () => {
  const apiRoutes = [
    {
      path: '/users/long/:id',
      method: 'POST',
      handler: { body: 'handler1' },
      constraints: { id: '\\d+' },
    },
  ];

  test('supports direct requests with two arguments', () => {
    expect(
      createRouter(apiRoutes, {
        path: 'users/long/1',
        method: 'POST',
      }),
    ).toEqual({
      path: 'users/long/1',
      method: 'POST',
      handler: { body: 'handler1' },
      params: { id: '1' },
    });
  });

  test('throws for an invalid direct request', () => {
    expect(() =>
      createRouter(apiRoutes, {
        path: 'users/long/abc',
        method: 'POST',
      }),
    ).toThrow();
  });
});
describe('Hexlet acceptance tests', () => {
  const officialRoutes = [
    {
      method: 'POST',
      path: 'users/long/:id',
      handler: { body: 'handler1' },
      constraints: { id: '\\d+' },
    },
    {
      path: 'users/long/:way',
      handler: { body: 'handler2' },
      constraints: { way: '[a-z]' },
    },
    {
      path: 'users/long/way/:name',
      handler: { body: 'handler3' },
      constraints: { name: '[a-z]+' },
    },
    {
      path: 'api/:id/:name/risc-v',
      handler: { body: 'handler4' },
      constraints: {
        id: '.',
        name: '^[a-z]+$',
      },
    },
    {
      method: 'PUT',
      path: 'api/:id/:uid',
      handler: { body: 'handler5' },
    },
    {
      path: 'api/to/Japan/',
      handler: { body: 'handler6' },
    },
    {
      path: '/',
      handler: { body: 'root' },
    },
    {
      path: '/courses/:course_id/exercises/:id',
      handler: { body: 'exercise!' },
      constraints: {
        id: '\\d+',
        course_id: '^[a-z]+$',
      },
    },
  ];

  test.each([
    [{ path: 'users/long/1', method: 'POST' }, { params: { id: '1' } }, 'handler1'],
    [{ path: 'users/long/a' }, { params: { way: 'a' } }, 'handler2'],
    [{ path: 'users/long/way/to' }, { params: { name: 'to' } }, 'handler3'],
    [{ path: 'api/id/names/risc-v' }, { params: { id: 'id', name: 'names' } }, 'handler4'],
    [{ path: 'api/v1/Risc/', method: 'PUT' }, { params: { id: 'v1', uid: 'Risc' } }, 'handler5'],
    [{ path: 'api/to/Japan/' }, { params: {} }, 'handler6'],
    [{ path: '/' }, { params: {} }, 'root'],
    [{ path: '/courses/js/exercises/1' }, { params: { id: '1', course_id: 'js' } }, 'exercise!'],
  ])('matches official route %j', (request, expected, handler) => {
    const result = createRouter(officialRoutes, request);

    expect(result).toMatchObject(expected);
    expect(result.handler.body).toEqual(handler);
  });
});
