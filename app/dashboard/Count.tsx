"use client";

import { ThemeToggle } from "@/components/ui/theme-toggle";
import { signOut } from "@/app/auth/actions";
import { useCounterStore } from "@/providers/counter-store-provider";

export function Count() {
  const count  = useCounterStore((state) => state.count)
  const incrementCount = useCounterStore((state) => state.incrementCount)
  console.log('Count client component re rendered')
  return (
    <div
        className="flex-reverse items-center"
        style={{width: 'auto'}}
    > 
        <p>{count}</p>
         <br/>   
        <button
          onClick={() => incrementCount() }
          className="outline border-red-800 rounded-md text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
        Increase Count
        </button>
    </div>
    
  );
}
