import { Emitter } from "./emitter";
import { measureLatency } from "./latency";
import { calculateStability } from "./stability";
import type {
  NetworkState,
  NetworkMonitorOptions,
  NetworkEventMap,
  ConnectionQuality,
} from "./types";

const DEFAULTS: Required<NetworkMonitorOptions> = {
  pingUrl: "https://www.gstatic.com/generate_204",
  interval: 10000,
  timeout: 5000,
  slowThreshold: 800,
  sampleSize: 10,
  autoStart: true,
};

const isBrowser = typeof window !== "undefined";

export class NetworkMonitor {
  private options: Required<NetworkMonitorOptions>;
  private emitter = new Emitter<NetworkEventMap>();
  private samples: (number | null)[] = [];
  private timer: ReturnType<typeof setInterval> | null = null;
  private running = false;
  private state: NetworkState;

  constructor(options: NetworkMonitorOptions = {}) {
    this.options = { ...DEFAULTS, ...options };
    this.state = this.buildState(null);
    if (this.options.autoStart && isBrowser) this.start();
  }

  // ---------- API عمومی ----------

  getState(): NetworkState {
    return this.state;
  }

  isOnline(): boolean {
    return this.state.online;
  }

  isSlow(): boolean {
    return this.state.slow;
  }

  on = this.emitter.on.bind(this.emitter);
  off = this.emitter.off.bind(this.emitter);

  start(): void {
    if (!isBrowser || this.running) return;
    this.running = true;

    window.addEventListener("online", this.handleOnline);
    window.addEventListener("offline", this.handleOffline);

    const conn = this.getConnection();
    conn?.addEventListener?.("change", this.handleConnectionChange);

    this.check();
    this.timer = setInterval(() => this.check(), this.options.interval);
  }

  stop(): void {
    if (!isBrowser) return;
    this.running = false;

    window.removeEventListener("online", this.handleOnline);
    window.removeEventListener("offline", this.handleOffline);
    this.getConnection()?.removeEventListener?.("change", this.handleConnectionChange);

    if (this.timer) clearInterval(this.timer);
    this.timer = null;
  }

  destroy(): void {
    this.stop();
    this.emitter.clear();
  }

  /** چک دستی */
  async check(): Promise<NetworkState> {
    if (!isBrowser) return this.state;

    if (!navigator.onLine) {
      this.update(null, true);
      return this.state;
    }

    const latency = await measureLatency(this.options.pingUrl, this.options.timeout);
    this.update(latency);
    return this.state;
  }

  // ---------- داخلی ----------

  private getConnection(): any {
    if (!isBrowser) return undefined;
    const nav: any = navigator;
    return nav.connection || nav.mozConnection || nav.webkitConnection;
  }

  private handleOnline = () => this.check();
  private handleOffline = () => this.update(null, true);
  private handleConnectionChange = () => this.check();

  private update(latency: number | null, forceOffline = false): void {
    this.samples.push(latency);
    if (this.samples.length > this.options.sampleSize) this.samples.shift();

    const prev = this.state;
    const next = this.buildState(latency, forceOffline);
    this.state = next;

    if (latency !== null) this.emitter.emit("latency", latency);

    if (prev.online !== next.online) {
      this.emitter.emit(next.online ? "online" : "offline", next);
    }

    if (!prev.slow && next.slow && next.online) {
      this.emitter.emit("slow", next);
    }
    if (prev.slow && !next.slow && next.online) {
      this.emitter.emit("recovered", next);
    }

    if (prev.online !== next.online || prev.slow !== next.slow || prev.quality !== next.quality) {
      this.emitter.emit("change", next);
    }
  }

  private buildState(latency: number | null, forceOffline = false): NetworkState {
    const conn = this.getConnection();
    const browserOnline = isBrowser ? navigator.onLine : true;
    const reachable = latency !== null;
    const online = !forceOffline && browserOnline && (reachable || this.samples.length === 0);

    const effectiveType: string | undefined = conn?.effectiveType;
    const slowByType = effectiveType === "slow-2g" || effectiveType === "2g";
    const slowByLatency = latency !== null && latency > this.options.slowThreshold;
    const slow = online && (slowByType || slowByLatency);

    let quality: ConnectionQuality;
    if (!online) quality = "offline";
    else if (slow) quality = "slow";
    else if (latency !== null && latency < 200) quality = "excellent";
    else quality = "good";

    return {
      online,
      slow,
      quality,
      latency,
      stability: calculateStability(this.samples),
      effectiveType,
      downlink: conn?.downlink,
      rtt: conn?.rtt,
      saveData: conn?.saveData,
      lastChecked: Date.now(),
    };
  }
}

export function createNetworkMonitor(options?: NetworkMonitorOptions) {
  return new NetworkMonitor(options);
}
