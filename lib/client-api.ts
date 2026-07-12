"use client";

import { useAuthStore } from "@/stores/auth-store";
import { jwtDecode } from "jwt-decode";

export class AuthError extends Error {
  constructor() {
    super("Authentication failed");
    this.name = "AuthError";
  }
}

let isRefreshing = false;
let refreshQueue: Array<() => void> = [];

async function refreshToken(): Promise<boolean> {
  const res = await fetch("/api/auth/refresh", {
    method: "POST",
    credentials: "include",
  });
  if (!res.ok) return false;
  
  const data = await res.json();
  
  if (data.accessToken) {
    try {
      const { exp } = jwtDecode<{ exp: number }>(data.accessToken);
      useAuthStore.getState().setTokens(data.accessToken, exp);
    } catch {
      useAuthStore.getState().setTokens(data.accessToken, Date.now() + 3600);
    }
  }
  
  return true;
}

async function ensureRefreshed(): Promise<boolean> {
  if (isRefreshing) {
    return new Promise((resolve) => {
      refreshQueue.push(() => resolve(true));
    });
  }

  isRefreshing = true;
  const result = await refreshToken();
  isRefreshing = false;
  refreshQueue.forEach((fn) => fn());
  refreshQueue = [];
  
  return result;
}

export async function clientFetch<T>(
  path: string,
  options?: RequestInit
): Promise<T> {
  const token = useAuthStore.getState().accessToken;

  const headers = {
    ...options?.headers,
    "Content-Type": "application/json",
  };
  
  if (token) {
    (headers as Record<string, string>)["Authorization"] = `Bearer ${token}`;
  }

  let res = await fetch(path, {
    ...options,
    credentials: "include",
    headers,
  });

  if (res.status === 401) {
    const refreshed = await ensureRefreshed();

    if (refreshed) {
      const newToken = useAuthStore.getState().accessToken;
      const newHeaders = {
        ...options?.headers,
        "Content-Type": "application/json",
        Authorization: `Bearer ${newToken}`,
      };
      
      res = await fetch(path, {
        ...options,
        credentials: "include",
        headers: newHeaders,
      });
    }

    if (!refreshed || res.status === 401) {
      window.location.href = "/auth/sign-in";
    }
  }

  if (!res.ok) {
    const error = await res.json().catch(() => ({}));
    throw new Error(error.message || `Request failed: ${res.status}`);
  }

  return res.json();
}

export function isAccessTokenExpired(): boolean {
  return useAuthStore.getState().isExpired();
}
