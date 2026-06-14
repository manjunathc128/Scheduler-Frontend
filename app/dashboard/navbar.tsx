"use client";

import { ThemeToggle } from "@/components/ui/theme-toggle";
import { signOut } from "@/app/auth/actions";

export function Navbar() {
  return (
    <nav className="flex items-center justify-between px-6 py-3 border-b bg-card">
      <div className="font-semibold text-lg">Dashboard</div>
      <div className="flex items-center gap-3">
        <ThemeToggle />
        <button
          onClick={() => null }
          className="text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          Sign Out
        </button>
      </div>
    </nav>
  );
}
