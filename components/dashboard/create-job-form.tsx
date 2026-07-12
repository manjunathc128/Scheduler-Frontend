"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { clientFetch } from "@/lib/client-api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:3000";

interface CreateJobPayload {
  queueName: string;
  priority: number;
  payload: Record<string, any>;
  deliverySemantics?: string;
  maxRetries?: number;
}

export function CreateJobForm({ onSuccess }: { onSuccess?: () => void }) {
  const [queueName, setQueueName] = useState("email");
  const [priority, setPriority] = useState(50);
  const [to, setTo] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [deliverySemantics, setDeliverySemantics] = useState("AT_LEAST_ONCE");
  const [maxRetries, setMaxRetries] = useState(3);

  const mutation = useMutation({
    mutationFn: (data: CreateJobPayload) =>
      clientFetch(`${BACKEND_URL}/jobs`, {
        method: "POST",
        body: JSON.stringify(data),
      }),
    onSuccess: () => {
      setTo("");
      setSubject("");
      setBody("");
      onSuccess?.();
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    mutation.mutate({
      queueName,
      priority,
      payload: { to, subject, body },
      deliverySemantics,
      maxRetries,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 p-4 border rounded-lg">
      <div className="flex flex-col gap-2">
        <Label htmlFor="queueName">Queue Name</Label>
        <Select
          id="queueName"
          value={queueName}
          onChange={(e) => setQueueName(e.target.value)}
        >
          <option value="email">Email</option>
        </Select>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="priority">
          Priority: <span className="font-mono">{priority}</span>
        </Label>
        <Input
          id="priority"
          type="range"
          min={0}
          max={100}
          value={priority}
          onChange={(e) => setPriority(Number(e.target.value))}
          className="cursor-pointer"
        />
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>Low (0)</span>
          <span>High (100)</span>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="to">To (Email)</Label>
        <Input
          id="to"
          type="email"
          placeholder="recipient@example.com"
          value={to}
          onChange={(e) => setTo(e.target.value)}
          required
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="subject">Subject</Label>
        <Input
          id="subject"
          type="text"
          placeholder="Email subject"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          required
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="body">Body</Label>
        <Textarea
          id="body"
          placeholder="Email body content..."
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={4}
          required
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="delivery">Delivery Semantics</Label>
        <Select
          id="delivery"
          value={deliverySemantics}
          onChange={(e) => setDeliverySemantics(e.target.value)}
        >
          <option value="AT_LEAST_ONCE">At Least Once</option>
          <option value="AT_MOST_ONCE">At Most Once</option>
          <option value="EXACTLY_ONCE">Exactly Once</option>
        </Select>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="maxRetries">Max Retries</Label>
        <Input
          id="maxRetries"
          type="number"
          min={0}
          max={10}
          value={maxRetries}
          onChange={(e) => setMaxRetries(Number(e.target.value))}
        />
      </div>

      {mutation.error && (
        <p className="text-sm text-destructive">
          {mutation.error.message}
        </p>
      )}

      {mutation.isSuccess && (
        <p className="text-sm text-green-600 dark:text-green-400">
          Job submitted successfully!
        </p>
      )}

      <Button type="submit" disabled={mutation.isPending}>
        {mutation.isPending ? "Submitting..." : "Submit Job"}
      </Button>
    </form>
  );
}
