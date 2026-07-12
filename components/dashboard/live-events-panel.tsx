"use client";

import { useSocketStore } from "@/providers/socket-store-provider";
import { EventCard } from "./event-card";

export function LiveEventsPanel() {
  const events = useSocketStore((s) => s.events);
  const connected = useSocketStore((s) => s.connected);

  return (
    <div className="flex flex-col h-full border rounded-lg">
      <div className="flex items-center justify-between p-4 border-b">
        <h2 className="font-semibold">Live Events</h2>
        <div className="flex items-center gap-2">
          <span
            className={`h-2 w-2 rounded-full ${
              connected ? "bg-green-500" : "bg-red-500"
            }`}
          />
          <span className="text-xs text-muted-foreground">
            {connected ? "Connected" : "Disconnected"}
          </span>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {events.length === 0 ? (
          <div className="flex items-center justify-center h-full text-muted-foreground text-sm">
            No events yet. Submit a job to see live updates.
          </div>
        ) : (
          events.map((event, i) => (
            <EventCard key={`${event.jobId}-${event.timestamp}-${i}`} event={event} />
          ))
        )}
      </div>
    </div>
  );
}
