import { useEffect, useState } from 'react';
import { getHealth, type Health } from '../api/health';

const badge = 'inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-medium';

export function ApiStatus() {
  const [health, setHealth] = useState<Health | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    getHealth(controller.signal)
      .then(setHealth)
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setError(err instanceof Error ? err.message : 'Unknown error');
      });

    return () => controller.abort();
  }, []);

  if (error) {
    return (
      <span role="status" className={`${badge} bg-red-50 text-red-700`}>
        <span className="h-2 w-2 rounded-full bg-red-500" />
        API error: {error}
      </span>
    );
  }

  if (!health) {
    return (
      <span role="status" className={`${badge} bg-slate-100 text-slate-600`}>
        <span className="h-2 w-2 animate-pulse rounded-full bg-slate-400" />
        Checking API…
      </span>
    );
  }

  return (
    <span role="status" className={`${badge} bg-emerald-50 text-emerald-700`}>
      <span className="h-2 w-2 rounded-full bg-emerald-500" />
      API online · database {health.database} · uptime {Math.round(health.uptime)}s
    </span>
  );
}
