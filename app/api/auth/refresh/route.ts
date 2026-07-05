import { jwtDecode } from "jwt-decode";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

const API_BASE = process.env.BACKEND_API_URL!;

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
    cookieStore.delete("access_token");
    cookieStore.delete("refresh_token");
    return NextResponse.json({ error: "Refresh failed" }, { status: 401 });
  }

  const { accessToken, refreshToken: newRefreshToken } = await res.json();

  // Set access_token as httpOnly cookie for proxy pattern
  cookieStore.set("access_token", accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 15,
  });

  // Optionally refresh refresh_token if backend returns new one
  if (newRefreshToken) {
    cookieStore.set("refresh_token", newRefreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });
  }

  // Return access_token in response body for client memory store
  return NextResponse.json({ accessToken });
}

// GET: Returns current access_token from cookie in body (for rehydration)
// POST: Refreshes token using refresh_token and returns new access_token
export async function GET() {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("access_token")?.value;
  const refreshToken = cookieStore.get("refresh_token")?.value;

  if (!accessToken) {
    // No access token, try to refresh using refresh token
    if (refreshToken) {
      const res = await fetch(`${API_BASE}/auth/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken }),
      });

      if (res.ok) {
        const { accessToken: newAccessToken } = await res.json();
        return NextResponse.json({ accessToken: newAccessToken });
      }
    }
    // No refresh token or refresh failed
    return NextResponse.json({ error: "No access token" }, { status: 401 });
  }

  // Return token from cookie in body (don't check expiry - client handles that)
  return NextResponse.json({ accessToken });
}
