'use client';

import React from 'react';
import { AlertCircle, RotateCcw } from 'lucide-react';

export default function WorkspaceErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="my-12 max-w-lg mx-auto bg-canvas border border-red-200 rounded-lg p-6 shadow-subtle space-y-3">
      <div className="flex items-center gap-2 text-red-700 text-sm font-semibold">
        <AlertCircle className="w-4 h-4" />
        Workspace Error
      </div>
      <p className="text-xs text-ink-secondary leading-relaxed">
        {error.message || 'An unexpected error occurred while loading this workspace view.'}
      </p>
      <button
        type="button"
        onClick={reset}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-ink text-white text-xs font-semibold hover:bg-ink/90"
      >
        <RotateCcw className="w-3.5 h-3.5" />
        Retry View
      </button>
    </div>
  );
}
