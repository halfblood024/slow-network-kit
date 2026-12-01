export async function measureLatency(url: string, timeout = 5000): Promise<number | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  const start = performance.now();

  try {
    // cache-busting تا از کش مرورگر نخونه
    const sep = url.includes("?") ? "&" : "?";
    await fetch(`${url}${sep}_=${Date.now()}`, {
      method: "HEAD",
      cache: "no-store",
      mode: "no-cors",
      signal: controller.signal,
    });
    return Math.round(performance.now() - start);
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
