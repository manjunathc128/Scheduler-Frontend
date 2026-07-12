"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { JobEvent, JobEventType } from "@/stores/socket-store";

const eventConfig: Record<JobEventType, { icon: string; variant: "default" | "secondary" | "destructive" | "success" | "warning" | "outline" }> = {
  "job.created": { icon: "🆕", variant: "secondary" },
  "job.queued": { icon: "📋", variant: "secondary" },
  "job.enqueued": { icon: "📋", variant: "secondary" },
  "job.processing": { icon: "⚡", variant: "warning" },
  "job.completed": { icon: "✅", variant: "success" },
  "job.failed": { icon: "❌", variant: "destructive" },
  "job.retry_scheduled": { icon: "🔄", variant: "warning" },
  "job.timeout": { icon: "⏰", variant: "destructive" },
  "job.crash_recovered": { icon: "🔧", variant: "warning" },
  "job.priority_updated": { icon: "📈", variant: "outline" },
};

function timeAgo(timestamp: string): string {
  const diff = Date.now() - new Date(timestamp).getTime();
  const seconds = Math.floor(diff / 1000);
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  return `${Math.floor(minutes / 60)}h ago`;
}

export function EventCard({ event }: { event: JobEvent }) {
  const config = eventConfig[event.event] || { icon: "📌", variant: "outline" as const };

  return (
    <Card className="transition-all hover:shadow-md">
      <CardContent className="p-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-lg shrink-0">{config.icon}</span>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <Badge variant={config.variant}>{event.event}</Badge>
                <span className="text-xs text-muted-foreground truncate">
                  {event.jobId}
                </span>
              </div>
              <p className="text-sm text-muted-foreground mt-1 truncate">
                {event.message}
              </p>
            </div>
          </div>
          <div className="flex flex-col items-end gap-1 shrink-0">
            <span className="text-xs text-muted-foreground">
              {timeAgo(event.timestamp)}
            </span>
            <span className="text-xs text-muted-foreground">
              {event.queueName} • P:{event.priority ?? "–"}
            </span>
          </div>
        </div>
        {event.error && (
          <p className="text-xs text-destructive mt-2 truncate">
            Error: {event.error}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
