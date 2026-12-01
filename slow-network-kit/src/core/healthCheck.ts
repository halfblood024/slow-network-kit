export interface HealthCheckResult {
  ok: boolean;
  status?: number;
  latency: number | null;
  error?: string;
}

export async function healthCheck(url: string, timeout = 5000): Promise<HealthCheckResult> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  const start = performance.now();

  try {
    const res = await fetch(url, {
      method: "GET",
      cache: "no-store",
      signal: controller.signal,
    });
    return {
      ok: res.ok,
      status: res.status,
      latency: Math.round(performance.now() - start),
    };
  } catch (e: any) {
    return {
      ok: false,
      latency: null,
      error: e?.name === "AbortError" ? "timeout" : (e?.message ?? "unknown"),
    };
  } finally {
    clearTimeout(timer);
  }
}
