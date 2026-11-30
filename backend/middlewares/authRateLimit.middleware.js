import { createHash } from "node:crypto";

export const createRateLimiter = ({ windowMs, max, keyFor }) => {
  const buckets = new Map();
  let requestCount = 0;
  const maxBuckets = 50_000;

  return (req, res, next) => {
    const now = Date.now();
    const key = keyFor(req);
    let bucket = buckets.get(key);

    if (!bucket || bucket.resetAt <= now) {
      if (!bucket && buckets.size >= maxBuckets) {
        for (const [bucketKey, value] of buckets) {
          if (value.resetAt <= now) buckets.delete(bucketKey);
        }
        if (buckets.size >= maxBuckets) buckets.delete(buckets.keys().next().value);
      }
      bucket = { count: 0, resetAt: now + windowMs };
      buckets.set(key, bucket);
    }

    bucket.count += 1;
    requestCount += 1;
    if (requestCount % 200 === 0) {
      for (const [bucketKey, value] of buckets) {
        if (value.resetAt <= now) buckets.delete(bucketKey);
      }
    }

    if (bucket.count > max) {
      const retryAfterSeconds = Math.max(1, Math.ceil((bucket.resetAt - now) / 1000));
      res.set("Retry-After", String(retryAfterSeconds));
      res.set("Cache-Control", "no-store");
      return res.status(429).json({ message: "Demasiados intentos. Esperá unos minutos antes de volver a intentar." });
    }

    next();
  };
};

const ipKey = (req) => req.ip || req.socket?.remoteAddress || "unknown";

const loginAccountKey = (req) => {
  const email = String(req.body?.email || "").trim().toLowerCase();
  const digest = createHash("sha256").update(email).digest("hex");
  return `${ipKey(req)}:${digest}`;
};

export const limitLoginByIp = createRateLimiter({ windowMs: 15 * 60 * 1000, max: 20, keyFor: ipKey });
export const limitLoginByAccount = createRateLimiter({ windowMs: 15 * 60 * 1000, max: 8, keyFor: loginAccountKey });
export const limitRegistrationByIp = createRateLimiter({ windowMs: 60 * 60 * 1000, max: 5, keyFor: ipKey });
