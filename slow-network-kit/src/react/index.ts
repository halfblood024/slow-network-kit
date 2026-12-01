import { useEffect, useRef, useState } from "react";
import { NetworkMonitor } from "../core/NetworkMonitor";
import { healthCheck } from "../core/healthCheck";
import type { NetworkMonitorOptions, NetworkState, NetworkEventMap } from "../core/types";

/** State ثابت برای سرور (SSR) تا hydration mismatch نداشته باشیم */
const SERVER_STATE: NetworkState = {
  online: true,
  slow: false,
  quality: "good",
  latency: null,
  stability: null,
  lastChecked: 0,
};

/** هوک اصلی: وضعیت کامل شبکه */
export function useNetwork(options?: NetworkMonitorOptions): NetworkState {
  const [state, setState] = useState<NetworkState>(SERVER_STATE);

  useEffect(() => {
    const m = new NetworkMonitor({ ...options, autoStart: false });
    setState(m.getState());
    m.start();

    const off1 = m.on("latency", () => setState(m.getState()));
    const off2 = m.on("change", () => setState(m.getState()));

    return () => {
      off1();
      off2();
      m.destroy();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return state;
}

export const useOnlineStatus = (opts?: NetworkMonitorOptions) => useNetwork(opts).online;

export const useIsSlowNetwork = (opts?: NetworkMonitorOptions) => useNetwork(opts).slow;

export const useLatency = (opts?: NetworkMonitorOptions) => useNetwork(opts).latency;

export const useConnectionStability = (opts?: NetworkMonitorOptions) => useNetwork(opts).stability;

/** گوش دادن به یک رویداد خاص: offline, online, slow, recovered, change, latency */
export function useNetworkEvent<K extends keyof NetworkEventMap>(
  event: K,
  handler: (payload: NetworkEventMap[K]) => void,
  options?: NetworkMonitorOptions
) {
  const handlerRef = useRef(handler);
  handlerRef.current = handler;

  useEffect(() => {
    const m = new NetworkMonitor(options);
    const off = m.on(event, (p) => handlerRef.current(p));
    return () => {
      off();
      m.destroy();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [event]);
}

/** هوک Health Check: بررسی دسترسی به سرور */
export function useHealthCheck(url: string, interval = 15000) {
  const [result, setResult] = useState<{
    ok: boolean;
    latency: number | null;
  } | null>(null);

  useEffect(() => {
    let active = true;

    const run = async () => {
      const r = await healthCheck(url);
      if (active) setResult({ ok: r.ok, latency: r.latency });
    };

    run();
    const id = setInterval(run, interval);

    return () => {
      active = false;
      clearInterval(id);
    };
  }, [url, interval]);

  return result;
}
