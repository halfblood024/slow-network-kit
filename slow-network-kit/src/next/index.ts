"use client";

export {
  useNetwork,
  useOnlineStatus,
  useIsSlowNetwork,
  useLatency,
  useConnectionStability,
  useNetworkEvent,
  useHealthCheck,
} from "../react";

/** برای چک کردن اینکه تو مرورگریم یا سرور */
export const isServer = typeof window === "undefined";
