import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const API_BASE = process.env.BACKEND_API_URL!;

/**
 * Attempts to refresh the access token using the refresh token cookie.
 * IMPORTANT: This sets cookies, so it can only be called from Server Actions
 * or Route Handlers — NOT from Server Component renders.
 */
async function refreshAccessToken(): Promise<string | null> {
  const cookieStore = await cookies();
  const refreshToken = cookieStore.get("refresh_token")?.value;

  if (!refreshToken) return null;

  const res = await fetch(`${API_BASE}/auth/refresh`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refreshToken }),
  });

  if (!res.ok) return null;

  const { accessToken } = await res.json();

  cookieStore.set("access_token", accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 15,
  });

  return accessToken;
}

/**
 * Server-side fetch for use in Server Actions and Route Handlers.
 * Automatically retries on 401 by refreshing the access token.
 */
export async function apiFetch<T>(
  path: string,
  options?: RequestInit
): Promise<T> {
  const cookieStore = await cookies();
  let token = cookieStore.get("access_token")?.value;

  const makeRequest = (accessToken: string | undefined) =>
    fetch(`${API_BASE}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(accessToken && { Authorization: `Bearer ${accessToken}` }),
        ...options?.headers,
      },
    });

  let res = await makeRequest(token);

  if (res.status === 401) {
    const newToken = await refreshAccessToken();

    if (newToken) {
      res = await makeRequest(newToken);
    }

    if (!newToken || res.status === 401) {
      cookieStore.delete("access_token");
      cookieStore.delete("refresh_token");
      redirect("/auth/sign-in");
    }
  }

  return res.json();
}

/**
 * Server-side fetch for use in Server Components (read-only context).
 * Cannot refresh tokens (cookie.set not allowed in Server Components).
 * On 401, simply redirects to sign-in.
 */
export async function apiRead<T>(
  path: string,
  options?: RequestInit
): Promise<T> {
  const cookieStore = await cookies();
  const token = cookieStore.get("access_token")?.value;

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options?.headers,
    },
  });

  if (res.status === 401) {
    redirect("/auth/sign-in");
  }

  return res.json();
}
