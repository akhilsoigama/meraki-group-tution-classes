import { createTRPCProxyClient, httpBatchLink } from "@trpc/client";
import type { AppRouter } from "../../../backend/src/trpc/appRouter";

export const trpc = createTRPCProxyClient<AppRouter>({
  links: [
    httpBatchLink({
      url: `${import.meta.env.VITE_API_BASE_URL || "http://localhost:4000"}/trpc`,
      headers() {
        const token = localStorage.getItem("coaching_token") || localStorage.getItem("meraki_token");
        return token
          ? {
            Authorization: `Bearer ${token}`,
          }
          : {};
      },
    }),
  ],
});
