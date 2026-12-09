import { User } from "@meraki/shared";

const USER_KEY = "coaching_user";
const LEGACY_TOKEN_KEYS = ["coaching_token", "meraki_token"];

function purgeLegacyTokenStorage(): void {
  if (typeof window === "undefined") return;
  for (const key of LEGACY_TOKEN_KEYS) {
    if (localStorage.getItem(key) !== null) {
      localStorage.removeItem(key);
    }
  }
}

export function setSession(user: User): void {
  purgeLegacyTokenStorage();
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function getSession(): {
  user: User | null;
  isAuthenticated: boolean;
} {
  purgeLegacyTokenStorage();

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
    user,
    isAuthenticated: Boolean(user),
  };
}

export function clearSession(): void {
  purgeLegacyTokenStorage();
  localStorage.removeItem(USER_KEY);
}

