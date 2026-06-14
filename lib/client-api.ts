"use client";

export class AuthError extends Error {
  constructor() {
    super("Authentication failed");
    this.name = "AuthError";
  }
}

let isRefreshing = false;
let refreshPromise: Promise<boolean> | null = null;

async function refreshToken(): Promise<boolean> {
  const res = await fetch("/api/auth/refresh", {
    method: "POST",
    credentials: "include",
  });
  return res.ok;
}

export async function clientFetch<T>(
  path: string,
  options?: RequestInit
): Promise<T> {
  let res = await fetch(path, {
    ...options,
    credentials: "include",
  });

  if (res.status === 401) {
    // Deduplicate concurrent refresh calls
    if (!isRefreshing) {
      isRefreshing = true;
      refreshPromise = refreshToken().finally(() => {
        isRefreshing = false;
        refreshPromise = null;
      });
    }

    const refreshed = await refreshPromise;

    if (refreshed) {
      // Retry original request with new cookie
      res = await fetch(path, {
        ...options,
        credentials: "include",
      });
    }

    if (!refreshed || res.status === 401) {
      window.location.href = "/auth/sign-in";
      throw new AuthError();
    }
  }

  if (!res.ok) {
    const error = await res.json().catch(() => ({}));
    throw new Error(error.message || `Request failed: ${res.status}`);
  }

  return res.json();
}
