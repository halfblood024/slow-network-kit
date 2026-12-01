/**
 * پایداری = ترکیبی از نرخ موفقیت و نوسان تأخیر (jitter)
 * خروجی بین ۰ تا ۱۰۰
 */
export function calculateStability(samples: (number | null)[]): number | null {
  if (samples.length < 2) return null;

  const valid = samples.filter((s): s is number => s !== null);
  const successRate = valid.length / samples.length;
  if (valid.length === 0) return 0;

  const avg = valid.reduce((a, b) => a + b, 0) / valid.length;
  const variance = valid.reduce((sum, v) => sum + (v - avg) ** 2, 0) / valid.length;
  const jitter = Math.sqrt(variance);

  // jitter نسبی: هرچی کمتر بهتر
  const jitterPenalty = Math.min(jitter / (avg || 1), 1);

  const score = successRate * 100 * (1 - jitterPenalty * 0.5);
  return Math.round(Math.max(0, Math.min(100, score)));
}
