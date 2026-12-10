import React from 'react';
import { Loader2 } from 'lucide-react';

export default function WorkspaceLoading() {
  return (
    <div className="py-16 flex items-center justify-center gap-2 text-xs text-ink-muted">
      <Loader2 className="w-4 h-4 animate-spin text-accent" />
      <span>Loading workspace data…</span>
    </div>
  );
}
