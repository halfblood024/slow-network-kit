export type ConnectionQuality = "excellent" | "good" | "slow" | "offline";

export interface NetworkState {
  online: boolean;
  slow: boolean;
  quality: ConnectionQuality;
  latency: number | null; // میلی‌ثانیه
  stability: number | null; // ۰ تا ۱۰۰
  effectiveType?: string; // 4g, 3g, ...
  downlink?: number; // Mbps
  rtt?: number;
  saveData?: boolean;
  lastChecked: number;
}

export interface NetworkMonitorOptions {
  /** آدرس سروری که برای ping استفاده می‌شه */
  pingUrl?: string;
  /** فاصله بین چک‌ها (ms) */
  interval?: number;
  /** timeout هر درخواست */
  timeout?: number;
  /** حد تأخیر برای "کند" حساب شدن */
  slowThreshold?: number;
  /** تعداد نمونه‌ها برای محاسبه پایداری */
  sampleSize?: number;
  /** شروع خودکار */
  autoStart?: boolean;
}

export type NetworkEventMap = {
  online: NetworkState;
  offline: NetworkState;
  slow: NetworkState;
  recovered: NetworkState;
  change: NetworkState;
  latency: number;
};
