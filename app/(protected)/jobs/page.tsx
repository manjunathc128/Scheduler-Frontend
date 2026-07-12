import { JobsList } from "@/components/jobs/jobs-list";

export default function JobsPage() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">All Jobs</h1>
      </div>
      <JobsList />
    </div>
  );
}
