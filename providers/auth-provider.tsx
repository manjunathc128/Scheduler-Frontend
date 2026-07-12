"use client";

import { useEffect, useState } from "react";
import { useAuthStore } from "@/providers/auth-store-provider";
import { jwtDecode } from "jwt-decode";

interface AuthProviderProps {
  children: React.ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const setTokens = useAuthStore((state) => state.setTokens);
  const [ready, setReady] = useState(false);
  console.log('Auth provider component rerendered responsible for token re hydration')
  useEffect(() => {
    const init = async () => {
      // On initial page load, try to rehydrate token from cookie via API
      // (httpOnly cookies can't be read by document.cookie)
      const res = await fetch("/api/auth/refresh", { method: "GET" });
      console.log('response inside auth provider /api/auth/refresh', res)
      
      if (res.ok) {
        const data = await res.json();
        if (data.accessToken) {
          try {
            const { exp } = jwtDecode<{ exp: number }>(data.accessToken);
            setTokens(data.accessToken, exp);
          } catch {
            setTokens(data.accessToken, Date.now() + 3600);
          }
        }
      }
      
      setReady(true);
    };

    init();
  }, [setTokens]);

  if (!ready) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  return <>{children}</>;
}
