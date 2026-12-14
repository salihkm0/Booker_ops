import {
  API_HEALTH_PATH,
  type ApiEnvelope,
  type ApiErrorEnvelope,
  type HealthPayload,
} from "@booker-ops/contracts";

const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

function readCookie(name: string): string | undefined {
  if (typeof document === "undefined") return undefined;
  const match = document.cookie
    .split("; ")
    .find((part) => part.startsWith(`${encodeURIComponent(name)}=`));
  return match ? decodeURIComponent(match.split("=").slice(1).join("=")) : undefined;
}

export async function apiRequest<T>(
  path: string,
  init: RequestInit & { json?: unknown } = {},
): Promise<T> {
  const { json, body, ...requestInit } = init;
  const headers = new Headers(init.headers);
  if (json !== undefined) headers.set("content-type", "application/json");
  if (!["GET", "HEAD"].includes((init.method ?? "GET").toUpperCase())) {
    const csrf = readCookie("csrf");
    if (csrf) headers.set("x-csrf-token", csrf);
  }

  const requestBody = json !== undefined ? JSON.stringify(json) : body;
  const fetchInit: RequestInit = {
    ...requestInit,
    headers,
    credentials: "include",
  };
  if (requestBody !== undefined) fetchInit.body = requestBody;

  const response = await fetch(`${apiUrl}${path}`, fetchInit);
  const payload = (await response.json().catch(() => null)) as unknown;
  if (!response.ok) {
    throw new Error(readApiErrorMessage(payload));
  }
  return payload as T;
}

export function fetchApiHealth() {
  return apiRequest<ApiEnvelope<HealthPayload>>(API_HEALTH_PATH);
}

function readApiErrorMessage(payload: unknown): string {
  if (
    typeof payload === "object" &&
    payload !== null &&
    "error" in payload &&
    typeof (payload as Partial<ApiErrorEnvelope>).error === "object" &&
    (payload as Partial<ApiErrorEnvelope>).error !== null &&
    "message" in (payload as ApiErrorEnvelope).error &&
    typeof (payload as ApiErrorEnvelope).error.message === "string"
  ) {
    return (payload as ApiErrorEnvelope).error.message;
  }
  return "Request failed. Check the request and try again.";
}
