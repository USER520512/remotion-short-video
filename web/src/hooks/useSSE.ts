import { useEffect, useRef, useCallback } from 'react';

type SSEHandler = (data: Record<string, unknown>) => void;

export function useSSE(jobId: string | null, onMessage: SSEHandler) {
  const handlerRef = useRef(onMessage);
  handlerRef.current = onMessage;

  const sourceRef = useRef<EventSource | null>(null);

  const close = useCallback(() => {
    sourceRef.current?.close();
    sourceRef.current = null;
  }, []);

  useEffect(() => {
    if (!jobId) return;

    close();
    const es = new EventSource(`/api/v2/jobs/${jobId}/events`);
    sourceRef.current = es;

    es.onmessage = (e) => {
      try {
        const data = JSON.parse(e.data);
        handlerRef.current(data);
      } catch { /* ignore */ }
    };

    es.onerror = () => {
      es.close();
    };

    return () => {
      es.close();
    };
  }, [jobId, close]);

  return close;
}
