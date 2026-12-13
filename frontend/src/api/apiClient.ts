const TOKEN_KEY = "eventdesk_token";
export const USER_KEY = "eventdesk_user";
export const ROLE_KEY = "eventdesk_role";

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

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? "http://localhost:5000/api";

export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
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

  const payload: unknown = await response.json();
  if (!response.ok) {
    const message =
      isRecord(payload) && typeof payload.message === "string"
        ? payload.message
        : "The request could not be completed.";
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
