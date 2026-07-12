"use client";

import { useState } from "react";
import { useSocketConnection } from "@/hooks/use-socket-events";
import { CreateJobForm } from "./create-job-form";
import { LiveEventsPanel } from "./live-events-panel";
import { Button } from "@/components/ui/button";

export function DashboardView() {
  const [showForm, setShowForm] = useState(false);

  // Establish socket connection
  useSocketConnection();

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[2fr_3fr] gap-6 h-[calc(100vh-8rem)]">
      {/* Left Panel — Create Job */}
      <div className="flex flex-col gap-4">
        <Button
          variant={showForm ? "outline" : "default"}
          onClick={() => setShowForm(!showForm)}
          className="w-fit"
        >
          {showForm ? "Cancel" : "+ Create Job"}
        </Button>

        {showForm && (
          <CreateJobForm onSuccess={() => setShowForm(false)} />
        )}
      </div>

      {/* Right Panel — Live Events */}
      <LiveEventsPanel />
    </div>
  );
}
