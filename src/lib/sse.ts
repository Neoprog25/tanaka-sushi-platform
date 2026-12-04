type SSEClient = { orderId: string; controller: ReadableStreamDefaultController };

const clients = new Map<string, SSEClient[]>();

export function addSSEClient(orderId: string, controller: ReadableStreamDefaultController) {
  const existing = clients.get(orderId) ?? [];
  clients.set(orderId, [...existing, { orderId, controller }]);
}

export function removeSSEClient(orderId: string, controller: ReadableStreamDefaultController) {
  const existing = clients.get(orderId) ?? [];
  clients.set(
    orderId,
    existing.filter((c) => c.controller !== controller)
  );
}

export function sendSSEEvent(orderId: string, data: object) {
  const orderClients = clients.get(orderId) ?? [];
  const payload = `data: ${JSON.stringify(data)}\n\n`;
  for (const client of orderClients) {
    try {
      client.controller.enqueue(new TextEncoder().encode(payload));
    } catch {
      // client disconnected
    }
  }
}
