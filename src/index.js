import { buildTree, findRoute } from './trie.js';

export default function createRouter(routes, initialRequest) {
  const tree = buildTree(routes);

  const serve = (request) => {
    const isLegacyRequest = typeof request === 'string';

    const { path, method = 'GET' } = isLegacyRequest ? { path: request } : request;

    const match = findRoute(tree, path, method);

    if (!match) {
      throw new Error(`Route not found: ${method} ${path}`);
    }

    const { route, values } = match;

    const params = Object.fromEntries(route.paramNames.map((name, index) => [name, values[index]]));

    const result = {
      path,
      handler: route.handler,
      params,
    };

    if (isLegacyRequest) {
      return result;
    }

    return {
      ...result,
      method,
    };
  };

  if (initialRequest !== undefined) {
    return serve(initialRequest);
  }

  return { serve };
}
