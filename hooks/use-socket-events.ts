"use client";

import { useEffect, useRef, useCallback } from "react";
import { io, Socket } from "socket.io-client";
import { useAuthStore } from "@/stores/auth-store";
import { useSocketStore } from "@/providers/socket-store-provider";
import type { JobEvent } from "@/stores/socket-store";

const BACKEND_WS_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:3000";

export function useSocketConnection() {
  const socketRef = useRef<Socket | null>(null);
  const accessToken = useAuthStore((s) => s.accessToken);
  const addEvent = useSocketStore((s) => s.addEvent);
  const setConnected = useSocketStore((s) => s.setConnected);

  // Use refs to avoid stale closures without causing reconnects
  const addEventRef = useRef(addEvent);
  const setConnectedRef = useRef(setConnected);
  addEventRef.current = addEvent;
  setConnectedRef.current = setConnected;

  useEffect(() => {
    if (!accessToken) return;

    // Don't reconnect if already connected with same token
    if (socketRef.current?.connected) return;

    const socket = io(`${BACKEND_WS_URL}/jobs`, {
      auth: { token: accessToken },
      transports: ["websocket"],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 2000,
    });

    socketRef.current = socket;

    socket.on("connect", () => {
      console.log("Socket connected");
      setConnectedRef.current(true);
    });

    socket.on("connected", (data) => {
      console.log("Socket authenticated:", data.message);
    });

    socket.on("job.event", (payload: JobEvent) => {
      console.log("Received job event:", payload);
      addEventRef.current(payload);
    });

    socket.on("disconnect", () => {
      console.log("Socket disconnected");
      setConnectedRef.current(false);
    });

    socket.on("connect_error", (err) => {
      console.error("Socket connection error:", err.message);
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
      setConnectedRef.current(false);
    };
  }, [accessToken]);

  return socketRef;
}
