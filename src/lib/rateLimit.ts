import { APP_CONFIG } from "@/config/app.config";

interface RateLimitBucket {
  timestamps: number[];
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

/**
 * Sunucu tarafı bellek içi sliding-window rate limiter.
 * Çoklu sunucu / serverless ölçeğe çıkıldığında arayüz bozulmadan Upstash Redis ile değiştirilebilir.
 */
const globalBuckets = new Map<string, RateLimitBucket>();

const MAX_BUCKET_ENTRIES = 5000;

function cleanupStaleBuckets(now: number, windowMs: number) {
  if (globalBuckets.size <= MAX_BUCKET_ENTRIES) return;
  for (const [key, bucket] of globalBuckets.entries()) {
    const valid = bucket.timestamps.filter((ts) => now - ts < windowMs);
    if (valid.length === 0) {
      globalBuckets.delete(key);
    } else {
      bucket.timestamps = valid;
    }
  }
}

export function checkRateLimit(identifier: string): RateLimitResult {
  const now = Date.now();
  const { maxRequestsPerWindow, windowMs } = APP_CONFIG.rateLimit;

  cleanupStaleBuckets(now, windowMs);

  const existing = globalBuckets.get(identifier) ?? { timestamps: [] };
  const recent = existing.timestamps.filter((ts) => now - ts < windowMs);

  if (recent.length >= maxRequestsPerWindow) {
    const oldestInWindow = recent[0] ?? now;
    const retryAfterMs = Math.max(1000, windowMs - (now - oldestInWindow));
    globalBuckets.set(identifier, { timestamps: recent });
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.ceil(retryAfterMs / 1000),
    };
  }

  recent.push(now);
  globalBuckets.set(identifier, { timestamps: recent });

  return {
    allowed: true,
    remaining: Math.max(0, maxRequestsPerWindow - recent.length),
    retryAfterSeconds: 0,
  };
}
