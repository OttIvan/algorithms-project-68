const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const compileRoute = (route) => {
  const paramNames = [];

  const pattern = route.path
    .split('/')
    .map((segment) => {
      if (segment.startsWith(':')) {
        paramNames.push(segment.slice(1));

        return '(\\w+)';
      }

      return escapeRegex(segment);
    })
    .join('/');

  return {
    ...route,
    regex: new RegExp(`^${pattern}$`),
    paramNames,
  };
};

export default function createRouter(routes) {
  const compiledRoutes = routes.map(compileRoute);

  const serve = (path) => {
    for (const route of compiledRoutes) {
      const match = path.match(route.regex);

      if (match) {
        const params = Object.fromEntries(
          route.paramNames.map((name, index) => [name, match[index + 1]]),
        );

        return {
          path,
          handler: route.handler,
          params,
        };
      }
    }

    throw new Error(`Route not found: ${path}`);
  };

  return { serve };
}
