"use client";

import { type ReactNode, createContext, useState, useContext } from "react";
import { useStore } from "zustand";
import { type SocketStore, createSocketStore } from "@/stores/socket-store";

export type SocketStoreApi = ReturnType<typeof createSocketStore>;

const SocketStoreContext = createContext<SocketStoreApi | undefined>(undefined);

export function SocketStoreProvider({ children }: { children: ReactNode }) {
  const [store] = useState(() => createSocketStore());

  return (
    <SocketStoreContext.Provider value={store}>
      {children}
    </SocketStoreContext.Provider>
  );
}

export const useSocketStore = <T,>(selector: (store: SocketStore) => T): T => {
  const context = useContext(SocketStoreContext);
  if (!context) {
    throw new Error("useSocketStore must be used within SocketStoreProvider");
  }
  return useStore(context, selector);
};
