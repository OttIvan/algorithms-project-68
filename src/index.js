export default function createRouter(routes) {
  const serve = (path) => {
    const route = routes.find((item) => item.path === path);

    if (!route) {
      throw new Error(`Route not found: ${path}`);
    }

    return route.handler;
  };

  return { serve };
}
