/**
 * Get the CPU limit based on CPU in bucket.
 * @returns CPU limit for this tick.
 */
export function getCpuLimit() {
  const { bucket, limit } = Game.cpu;
  if (!limit) return 500; // Sim room

  const multipliers = [1.5, 1.3, 1.1, 1, 0.9, 0.8, 0.7, 0.6, 0.5];
  const thresholds = [9500, 9000, 8000, 5000, 4000, 3000, 2000, 1000];

  for (let i = 0; i < thresholds.length; i++) {
    if (bucket > thresholds[i]) {
      return limit * multipliers[i];
    }
  }

  return limit * 0.5;
}
