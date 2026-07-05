import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtDecode } from "jwt-decode";

export async function middleware(request: NextRequest) {
  const token = request.cookies.get("access_token")?.value;
  const refreshToken = request.cookies.get("refresh_token")?.value;
  const isAuthPage = request.nextUrl.pathname.startsWith("/auth");
  console.log('access token insider middleware', token)
  // Already logged in trying to access auth pages → redirect to dashboard
  if (isAuthPage && token) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  // Not logged in trying to access protected routes → redirect to sign-in
  if (!isAuthPage && !token && !refreshToken) {
    return NextResponse.redirect(new URL("/auth/sign-in", request.url));
  }

  // If token is undefined (expired and removed by browser) but refresh token exists, refresh it
  if (!token && refreshToken) {
    console.log('came here for !token and refresh token block on middleware for refresh token')
    const newTokens = await refreshAccessToken(refreshToken);
    
    if (!newTokens) {
      // Refresh failed, force logout
      const response = NextResponse.redirect(
        new URL("/auth/sign-in", request.url)
      );
      response.cookies.delete("access_token");
      response.cookies.delete("refresh_token");
      return response;
    }

    const response = NextResponse.next();
    response.cookies.set("access_token", newTokens.accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 15,
    });
    
    if (newTokens.refreshToken) {
      response.cookies.set("refresh_token", newTokens.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
      });
    }
    
    return response;
  }

  // If token is expired, refresh it
  if (token && refreshToken) {
    const isExpired = isTokenExpired(token);
    
    if (isExpired) {
      const newTokens = await refreshAccessToken(refreshToken);
      
      if (!newTokens) {
        // Refresh failed, force logout
        const response = NextResponse.redirect(
          new URL("/auth/sign-in", request.url)
        );
        response.cookies.delete("access_token");
        response.cookies.delete("refresh_token");
        return response;
      }

      const response = NextResponse.next();
      response.cookies.set("access_token", newTokens.accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 15,
      });
      
      if (newTokens.refreshToken) {
        response.cookies.set("refresh_token", newTokens.refreshToken, {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: "lax",
          path: "/",
          maxAge: 60 * 60 * 24 * 7,
        });
      }
      
      return response;
    }
  }

  return NextResponse.next();
}

function isTokenExpired(token: string): boolean {
  try {
    const { exp } = jwtDecode<{ exp: number }>(token);
    // 10s buffer to avoid edge cases
    return Date.now() >= exp * 1000 - 10_000;
  } catch {
    return true;
  }
}

async function refreshAccessToken(refreshToken: string) {
  try {
    const res = await fetch(`${process.env.BACKEND_API_URL}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
    });

    if (!res.ok) return null;

    return res.json();
  } catch {
    return null;
  }
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - /api/auth/* (auth routes - avoid infinite loop)
     */
    "/((?!_next/static|_next/image|favicon.ico|api/auth).*)",
  ],
};
