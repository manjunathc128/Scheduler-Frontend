"use client";

import { useEffect, useState } from "react";
import { useAuthStore } from "@/stores/auth-store";
import { jwtDecode } from "jwt-decode";

interface AuthProviderProps {
  children: React.ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const setTokens = useAuthStore((state) => state.setTokens);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const init = async () => {
      const res = await fetch("/api/auth/refresh", { method: "GET" });
      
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
