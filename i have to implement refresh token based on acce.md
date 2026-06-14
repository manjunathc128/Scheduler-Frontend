# i have to implement refresh token based on acce...

Exported: 12/06/2026, 15:07:30

## Steering Documents

**Workspace:**
- AGENTS.md

---

**User:**

i have to implement refresh token based on access token expiry , based on status code 401 on any api call either from browser or server actions , on my react and reduxtoolkit application i have implemented using axios response interceptors and used to check if status code 401 we used to send refresh token through browser http only cookie and get access token and keep user remain authenticated withpout redirecting to login , if even refresh token has expired we used to redirect users to sign . how to achieve same on Nextjs , how to we solve this on real world ?

---

**Assistant:**

Great question. The refresh token flow in Next.js is trickier than a pure React SPA because you have two runtime contexts — the browser and the server — and both can make API calls that might get a 401.

Let me look at your current setup first to understand what you're working with.

Now I have a clear picture. Here's how to solve the refresh token problem in Next.js for real-world apps:

## The Challenge

In your old React + Redux Toolkit setup, everything ran in the browser — one axios instance, one interceptor, done. In Next.js you have **3 places** that make API calls:

1. **Server Components / Server Actions** (run on the server, use `cookies()`)
2. **Middleware** (runs on Edge, limited APIs)
3. **Client Components** (browser, via React Query or fetch)

Each needs a different refresh strategy because they have different access to cookies and different redirect mechanisms.

## The Real-World Architecture

Here's the approach production Next.js apps use:

### 1. Your backend should return both tokens on login

```
POST /auth/login → { accessToken, refreshToken }
```

- `accessToken` → stored in an httpOnly cookie (short-lived, 15 min)
- `refreshToken` → stored in a **separate** httpOnly cookie (long-lived, 7–30 days)

### 2. Server-side refresh (for Server Actions + Server Components)

Update your `lib/api.ts` to attempt a refresh before giving up:

```typescript
// lib/api.ts
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const API_BASE = "http://localhost:3000";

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

  // Update the cookie with the new access token
  cookieStore.set("access_token", accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 15,
  });

  return accessToken;
}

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

  // Got 401 → try refresh
  if (res.status === 401) {
    const newToken = await refreshAccessToken();

    if (newToken) {
      // Retry the original request with new token
      res = await makeRequest(newToken);
    }

    // Still 401 or no refresh token → force login
    if (!newToken || res.status === 401) {
      cookieStore.delete("access_token");
      cookieStore.delete("refresh_token");
      redirect("/auth/sign-in");
    }
  }

  return res.json();
}
```

### 3. Client-side refresh (for React Query / browser fetches)

Create a client-side fetch wrapper that calls a Next.js API route to refresh:

```typescript
// lib/client-api.ts
"use client";

export class AuthError extends Error {
  constructor() {
    super("Authentication failed");
    this.name = "AuthError";
  }
}

export async function clientFetch<T>(
  path: string,
  options?: RequestInit
): Promise<T> {
  let res = await fetch(path, {
    ...options,
    credentials: "include", // sends cookies
  });

  if (res.status === 401) {
    // Try to refresh via our Next.js route handler
    const refreshRes = await fetch("/api/auth/refresh", {
      method: "POST",
      credentials: "include",
    });

    if (refreshRes.ok) {
      // Retry original request — new access_token cookie is now set
      res = await fetch(path, {
        ...options,
        credentials: "include",
      });
    }

    if (!refreshRes.ok || res.status === 401) {
      // Refresh failed → redirect to login
      window.location.href = "/auth/sign-in";
      throw new AuthError();
    }
  }

  return res.json();
}
```

### 4. The refresh API route (bridges client → server)

```typescript
// app/api/auth/refresh/route.ts
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

const API_BASE = "http://localhost:3000";

export async function POST() {
  const cookieStore = await cookies();
  const refreshToken = cookieStore.get("refresh_token")?.value;

  if (!refreshToken) {
    return NextResponse.json({ error: "No refresh token" }, { status: 401 });
  }

  const res = await fetch(`${API_BASE}/auth/refresh`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refreshToken }),
  });

  if (!res.ok) {
    // Refresh token expired → clear everything
    cookieStore.delete("access_token");
    cookieStore.delete("refresh_token");
    return NextResponse.json({ error: "Refresh failed" }, { status: 401 });
  }

  const { accessToken } = await res.json();

  cookieStore.set("access_token", accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 15,
  });

  return NextResponse.json({ success: true });
}
```

### 5. Update your sign-in action to store both tokens

```typescript
// In app/auth/actions.ts signIn function
const { accessToken, refreshToken } = await res.json();

const cookieStore = await cookies();
cookieStore.set("access_token", accessToken, {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
  maxAge: 60 * 15, // 15 minutes
});

cookieStore.set("refresh_token", refreshToken, {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
  maxAge: 60 * 60 * 24 * 7, // 7 days
});
```

### 6. Middleware stays lightweight

Your middleware should NOT attempt refreshes (Edge runtime has limitations, and you'd create redirect loops). Keep it as a quick gate:

```typescript
// middleware.ts — no changes needed from what you have
// It just checks if access_token cookie exists.
// If it's expired, the actual API call will trigger the refresh flow.
```

The middleware only checks cookie *presence*, not validity. The actual token validation + refresh happens when the API is called.

## Summary of the flow

```
Browser/Server makes API call
        ↓
    Got 401?
        ↓ Yes
  Send refresh_token to /auth/refresh
        ↓
  Got new accessToken? → Retry original request ✓
        ↓ No
  Redirect to /auth/sign-in (session fully expired)
```

The key difference from your React/Redux setup: instead of one axios interceptor, you have the same logic split into `apiFetch` (server-side) and `clientFetch` + a route handler (client-side). Same concept, two execution contexts.

Want me to implement this in your project?

---
