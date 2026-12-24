import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { setupRouterSsrQueryIntegration } from "@tanstack/react-router-ssr-query";
import { routeTree } from "./routeTree.gen";

export function getRouter() {
  // Short, so data refreshes on the next focus or mount. Slow page loads outlast it: a query the server
  // hydrates needs `refetchOnMount: false` to avoid a refetch on load (see `meQueryOptions`).
  const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: 50 } } });
  const router = createRouter({
    routeTree,
    scrollRestoration: true,
    defaultPreload: "intent",
    defaultNotFoundComponent: () => <p>Page not found.</p>,
    defaultErrorComponent: () => <p role="alert">Something went wrong.</p>,
    context: { queryClient },
  });
  // Provides the QueryClient and carries the server's query cache to the browser.
  setupRouterSsrQueryIntegration({ router, queryClient });
  return router;
}
