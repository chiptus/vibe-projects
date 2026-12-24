import { queryOptions } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "./auth.middleware";

/** The signed-in person for the current request, or null when signed out. */
export const getMe = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(({ context }) => context.user && { name: context.user.name, email: context.user.email });

export const meQueryOptions = queryOptions({
  queryKey: ["me"],
  queryFn: () => getMe(),
  // The route loader already fetched this on the server. On a slow connection the page hydrates after
  // the data has gone stale, so without this the browser would fetch it again on load.
  refetchOnMount: false,
});
