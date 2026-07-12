import { createStore } from "zustand/vanilla";

export type JobEventType =
  | "job.created"
  | "job.queued"
  | "job.enqueued"
  | "job.processing"
  | "job.completed"
  | "job.failed"
  | "job.retry_scheduled"
  | "job.timeout"
  | "job.crash_recovered"
  | "job.priority_updated";

export interface JobEvent {
  jobId: string;
  ownerId: string;
  event: JobEventType;
  queueName: string;
  status: string;
  priority?: number;
  retryCount?: number;
  retryIn?: number;
  error?: string;
  result?: Record<string, any>;
  timestamp: string;
  message: string;
}

interface SocketState {
  events: JobEvent[];
  connected: boolean;
}

interface SocketActions {
  addEvent: (event: JobEvent) => void;
  clearEvents: () => void;
  setConnected: (connected: boolean) => void;
}

export type SocketStore = SocketState & SocketActions;

const MAX_EVENTS = 50;

export const createSocketStore = () => {
  return createStore<SocketStore>()((set) => ({
    events: [],
    connected: false,
    addEvent: (event: JobEvent) =>
      set((state) => ({
        events: [event, ...state.events].slice(0, MAX_EVENTS),
      })),
    clearEvents: () => set({ events: [] }),
    setConnected: (connected: boolean) => set({ connected }),
  }));
};
