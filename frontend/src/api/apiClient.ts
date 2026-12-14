const TOKEN_KEY = "eventdesk_token";
export const USER_KEY = "eventdesk_user";
export const ROLE_KEY = "eventdesk_role";
export const SESSION_EXPIRED_EVENT = "eventdesk:session-expired";

const LEGACY_SESSION_KEYS = [
  [TOKEN_KEY, "stagepass_token"],
  [USER_KEY, "stagepass_user"],
  [ROLE_KEY, "stagepass_role"]
] as const;

function migrateLegacySession(): void {
  for (const [currentKey, legacyKey] of LEGACY_SESSION_KEYS) {
    const legacyValue = window.localStorage.getItem(legacyKey);
    if (legacyValue === null) {
      continue;
    }

    if (window.localStorage.getItem(currentKey) === null) {
      window.localStorage.setItem(currentKey, legacyValue);
    }
    window.localStorage.removeItem(legacyKey);
  }
}

const defaultApiBaseUrl = import.meta.env.PROD
  ? "https://incubyte-tdd-1.onrender.com/api"
  : import.meta.env.DEV
    ? "http://localhost:5000/api"
    : "https://incubyte-tdd-1.onrender.com/api";
const configuredApiBaseUrl =
  import.meta.env.VITE_API_BASE_URL?.trim() || defaultApiBaseUrl;
const baseUrlWithoutTrailingSlash = configuredApiBaseUrl.replace(/\/+$/, "");

export const API_BASE_URL = /\/api$/i.test(baseUrlWithoutTrailingSlash)
  ? baseUrlWithoutTrailingSlash
  : `${baseUrlWithoutTrailingSlash}/api`;

export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

let redirectingAfterSessionExpiry = false;

export function clearStoredSession(): void {
  clearAccessToken();
  window.localStorage.removeItem(USER_KEY);
  window.localStorage.removeItem(ROLE_KEY);
}

function handleExpiredSession(): void {
  clearStoredSession();
  window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
  if (!redirectingAfterSessionExpiry && window.location.pathname !== "/login") {
    redirectingAfterSessionExpiry = true;
    window.location.replace("/login");
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const token = getAccessToken();
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers
  });

  if (response.status === 204) {
    return undefined as T;
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch (error) {
    if (response.status === 401) {
      handleExpiredSession();
      throw new ApiError("Your session has expired. Please sign in again.", 401);
    }
    throw error;
  }
  if (!response.ok) {
    const message =
      isRecord(payload) && typeof payload.message === "string"
        ? payload.message
        : "The request could not be completed.";
    if (
      response.status === 401 ||
      message.toLowerCase().includes("invalid or expired token")
    ) {
      handleExpiredSession();
    }
    throw new ApiError(message, response.status);
  }

  return payload as T;
}

export function saveAccessToken(token: string): void {
  migrateLegacySession();
  window.localStorage.setItem(TOKEN_KEY, token);
}

export function clearAccessToken(): void {
  migrateLegacySession();
  window.localStorage.removeItem(TOKEN_KEY);
}

export function getAccessToken(): string | null {
  migrateLegacySession();
  return window.localStorage.getItem(TOKEN_KEY);
}
