const DYNAMIC_SEGMENT = Symbol('dynamic');

const createNode = () => ({
  children: new Map(),
  routes: [],
});

const splitPath = (path) => (path === '/' ? [] : path.split('/').slice(1));

export const buildTree = (routes) => {
  const root = createNode();

  routes.forEach((route, index) => {
    let node = root;
    const paramNames = [];

    for (const segment of splitPath(route.path)) {
      const isDynamic = segment.startsWith(':');

      const key = isDynamic ? DYNAMIC_SEGMENT : segment;

      if (isDynamic) {
        paramNames.push(segment.slice(1));
      }

      if (!node.children.has(key)) {
        node.children.set(key, createNode());
      }

      node = node.children.get(key);
    }

    node.routes.push({
      handler: route.handler,
      method: route.method ?? 'GET',
      paramNames,
      index,
    });
  });

  return root;
};

export const findRoute = (root, path, method) => {
  const segments = splitPath(path);
  let bestMatch = null;

  const walk = (node, position, values) => {
    if (position === segments.length) {
      for (const route of node.routes) {
        if (route.method !== method) {
          continue;
        }

        if (!bestMatch || route.index < bestMatch.route.index) {
          bestMatch = { route, values };
        }
      }

      return;
    }

    const segment = segments[position];
    const staticChild = node.children.get(segment);

    if (staticChild) {
      walk(staticChild, position + 1, values);
    }

    const dynamicChild = node.children.get(DYNAMIC_SEGMENT);

    if (dynamicChild && /^\w+$/.test(segment)) {
      walk(dynamicChild, position + 1, [...values, segment]);
    }
  };

  walk(root, 0, []);

  return bestMatch;
};
