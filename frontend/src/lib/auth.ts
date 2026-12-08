import { User } from "@meraki/shared";

const TOKEN_KEY = "coaching_token";
const USER_KEY = "coaching_user";

function isJwtExpired(token: string): boolean {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return false;
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
    const payload = JSON.parse(atob(padded)) as { exp?: number };
    return typeof payload.exp === "number" && payload.exp * 1000 <= Date.now();
  } catch {
    return false;
  }
}

export function setSession(token: string, user: User): void {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function getSession(): {
  token: string | null;
  user: User | null;
  isAuthenticated: boolean;
} {
  let token = localStorage.getItem(TOKEN_KEY);

  // Guard: Auto-purge legacy bloated tokens (>2KB) to prevent HTTP 431 Request Header Fields Too Large
  if (token && token.length > 2048) {
    console.warn("[Auth] Purging oversized legacy token (>2KB) from localStorage to prevent HTTP 431 header error.");
    localStorage.removeItem(TOKEN_KEY);
    token = null;
  }

  // Guard: Clear expired JWT immediately so expired tokens don't silently block notifications & APIs
  if (token && isJwtExpired(token)) {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    token = null;
  }

  const userStr = localStorage.getItem(USER_KEY);
  let user: User | null = null;

  if (userStr) {
    try {
      user = JSON.parse(userStr) as User;
      // Auto-resolve className from batch if missing or not populated
      if (user && user.batch) {
        const matchStd = user.batch.match(/(9th|10th|11th|12th)/i);
        if (matchStd) {
          const raw = matchStd[1].toLowerCase();
          if (raw.startsWith("9")) user.className = "9th";
          else if (raw.startsWith("10")) user.className = "10th";
          else if (raw.startsWith("11")) user.className = "11th";
          else if (raw.startsWith("12")) user.className = "12th";
        }
      }
    } catch {
      user = null;
    }
  }

  return {
    token,
    user,
    isAuthenticated: Boolean(token && user),
  };
}

export function clearSession(): void {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

