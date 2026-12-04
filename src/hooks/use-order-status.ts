"use client";

import { useEffect, useState } from "react";
import type { OrderStatus } from "@/types";

export function useOrderStatus(orderId: string, initialStatus: OrderStatus) {
  const [status, setStatus] = useState<OrderStatus>(initialStatus);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    const es = new EventSource(`/api/orders/${orderId}/sse`);

    es.onopen = () => setConnected(true);

    es.onmessage = (e) => {
      try {
        const data = JSON.parse(e.data as string) as { type: string; status: OrderStatus };
        if (data.type === "status") setStatus(data.status);
      } catch { /* ignore malformed */ }
    };

    es.onerror = () => {
      setConnected(false);
      // EventSource reconnects automatically; if it keeps failing we close it
    };

    return () => {
      es.close();
      setConnected(false);
    };
  }, [orderId]);

  return { status, connected };
}
