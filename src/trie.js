const DEFAULT_CONSTRAINT = '\\w+';

const createNode = () => ({
  children: new Map(),
  dynamicChildren: new Map(),
  routes: [],
});

const splitPath = (path) => (path === '/' ? [] : path.split('/').slice(1));

export const buildTree = (routes) => {
  const root = createNode();

  routes.forEach((route, index) => {
    let node = root;
    const paramNames = [];

    for (const segment of splitPath(route.path)) {
      if (segment.startsWith(':')) {
        const name = segment.slice(1);

        const constraint = route.constraints?.[name] ?? DEFAULT_CONSTRAINT;

        paramNames.push(name);

        if (!node.dynamicChildren.has(constraint)) {
          node.dynamicChildren.set(constraint, {
            regex: new RegExp(`^(?:${constraint})$`),
            node: createNode(),
          });
        }

        node = node.dynamicChildren.get(constraint).node;
      } else {
        if (!node.children.has(segment)) {
          node.children.set(segment, createNode());
        }

        node = node.children.get(segment);
      }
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

    for (const dynamicChild of node.dynamicChildren.values()) {
      if (dynamicChild.regex.test(segment)) {
        walk(dynamicChild.node, position + 1, [...values, segment]);
      }
    }
  };

  walk(root, 0, []);

  return bestMatch;
};
