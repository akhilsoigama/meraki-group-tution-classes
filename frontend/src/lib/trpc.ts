import { createTRPCProxyClient, httpBatchLink } from "@trpc/client";
import type { AppRouter } from "../../../backend/src/trpc/appRouter";
import { clearSession } from "./auth";

const configuredBase = import.meta.env.VITE_API_BASE_URL;
const isViteProxyOrigin =
  typeof window !== "undefined" &&
  (window.location.port === "4173" || window.location.port === "3000") &&
  (!configuredBase || /^https?:\/\/(localhost|127\.0\.0\.1):4000\/?$/i.test(configuredBase));
const apiBase = isViteProxyOrigin
  ? ""
  : configuredBase ?? (import.meta.env.PROD ? "" : "http://localhost:4000");

export const trpc = createTRPCProxyClient<AppRouter>({
  links: [
    httpBatchLink({
      url: `${apiBase}/trpc`,
      maxURLLength: 2048,
      maxItems: 3, // Safely caps batch items per request to avoid giant headers and URL overflow
      async fetch(url, options) {
        const res = await globalThis.fetch(url, {
          ...options,
          credentials: "include",
        });
        if (res.status === 401 && typeof window !== "undefined") {
          const reqUrl = String(url);
          if (!reqUrl.includes("auth.login")) {
            clearSession();
            if (!window.location.pathname.startsWith("/login")) {
              window.location.replace("/login");
            }
          }
        }
        return res;
      },
    }),
  ],
});
