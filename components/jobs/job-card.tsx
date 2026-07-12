"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export interface JobData {
  id: string;
  jobId: string;
  queueName: string;
  status: string;
  priority: number;
  payload: Record<string, any>;
  retryCount: number;
  maxRetries: number;
  deliverySemantics: string;
  error?: string;
  createdAt: string;
}

const statusConfig: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "success" | "warning" | "outline" }> = {
  PENDING: { label: "🕐 Pending", variant: "secondary" },
  PROCESSING: { label: "⚡ Processing", variant: "warning" },
  COMPLETED: { label: "✅ Completed", variant: "success" },
  FAILED: { label: "❌ Failed", variant: "destructive" },
  CANCELLED: { label: "🚫 Cancelled", variant: "outline" },
  DELAYED: { label: "🔄 Delayed", variant: "warning" },
};

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const seconds = Math.floor(diff / 1000);
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export function JobCard({ job }: { job: JobData }) {
  const config = statusConfig[job.status] || { label: job.status, variant: "outline" as const };

  return (
    <Card className="transition-all hover:shadow-md">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-mono truncate">
            {job.jobId}
          </CardTitle>
          <Badge variant={config.variant}>{config.label}</Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col gap-2 text-sm">
          <div className="flex justify-between text-muted-foreground">
            <span>Queue: {job.queueName}</span>
            <span>Priority: {job.priority}</span>
          </div>
          <div className="flex justify-between text-muted-foreground">
            <span>Retries: {job.retryCount}/{job.maxRetries}</span>
            <span>{timeAgo(job.createdAt)}</span>
          </div>
          <div className="mt-1 rounded bg-muted p-2 font-mono text-xs overflow-hidden">
            <pre className="truncate">
              {JSON.stringify(job.payload, null, 2).slice(0, 100)}
            </pre>
          </div>
          {job.error && (
            <p className="text-xs text-destructive truncate mt-1">
              Error: {job.error}
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
