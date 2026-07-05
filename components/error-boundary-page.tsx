"use client";

import { useEffect } from "react";

interface ErrorBoundaryPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorBoundaryPage({
  error,
  reset,
}: ErrorBoundaryPageProps) {
  useEffect(() => {
    console.error("ErrorBoundaryPage caught:", error);
  }, [error]);

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="max-w-md w-full p-6 bg-white rounded-lg shadow-md">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">
          Something went wrong
        </h1>
        <p className="text-gray-600 mb-4">
          {error.message || "An unexpected error occurred"}
        </p>
        {error.digest && (
          <p className="text-sm text-gray-400 mb-4">
            Error ID: {error.digest}
          </p>
        )}
        <button
          onClick={reset}
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          Try again
        </button>
      </div>
    </div>
  );
}
