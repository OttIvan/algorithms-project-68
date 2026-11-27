import { buildTree, findRoute } from './trie.js';

export default function createRouter(routes) {
  const tree = buildTree(routes);

  const serve = (path) => {
    const match = findRoute(tree, path);

    if (!match) {
      throw new Error(`Route not found: ${path}`);
    }

    const { route, values } = match;

    const params = Object.fromEntries(route.paramNames.map((name, index) => [name, values[index]]));

    return {
      path,
      handler: route.handler,
      params,
    };
  };

  return { serve };
}
