import { NetworkMonitor } from "../core/NetworkMonitor";

/**
 * ارسال تغییرات وضعیت شبکه به Service Worker
 * تا بتونه استراتژی کش رو تغییر بده
 */
export function bridgeToServiceWorker(monitor: NetworkMonitor): () => void {
  if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) {
    return () => {};
  }

  const send = () => {
    navigator.serviceWorker.controller?.postMessage({
      type: "NETWORK_STATE",
      payload: monitor.getState(),
    });
  };

  const off = monitor.on("change", send);
  send();
  return off;
}

/**
 * کد کمکی داخل Service Worker (sw.js):
 * state شبکه رو از صفحه می‌گیره
 */
export function listenInServiceWorker(onChange: (state: any) => void): void {
  // @ts-ignore
  self.addEventListener("message", (event: MessageEvent) => {
    if (event.data?.type === "NETWORK_STATE") {
      onChange(event.data.payload);
    }
  });
}

/** تشخیص آفلاین بودن داخل خود SW از روی خطای fetch */
export async function fetchWithOfflineFallback(
  request: Request,
  cacheName: string
): Promise<Response> {
  try {
    const res = await fetch(request);
    const cache = await caches.open(cacheName);
    cache.put(request, res.clone());
    return res;
  } catch {
    const cached = await caches.match(request);
    if (cached) return cached;
    return new Response("Offline", { status: 503 });
  }
}
