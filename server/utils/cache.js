import Redis from 'ioredis';

let redis = null;
const memory = new Map();
const enabled = !!process.env.REDIS_URL;

if (enabled) {
  try {
    redis = new Redis(process.env.REDIS_URL, { lazyConnect: true, maxRetriesPerRequest: 2 });
    // connect lazily; errors will fall back to memory
    redis.on('error', (e) => {
      // eslint-disable-next-line no-console
      console.error('Redis error:', e.message);
    });
  } catch (e) {
    // eslint-disable-next-line no-console
    console.error('Failed to init Redis:', e.message);
  }
}

export async function get(key) {
  try {
    if (redis) {
      const val = await redis.get(key);
      return val ? JSON.parse(val) : null;
    }
  } catch (e) {}
  return memory.has(key) ? memory.get(key) : null;
}

export async function set(key, value, ttlSeconds = 300) {
  try {
    if (redis) {
      await redis.set(key, JSON.stringify(value), 'EX', ttlSeconds);
      return;
    }
  } catch (e) {}
  memory.set(key, value);
  // simple memory ttl
  setTimeout(() => memory.delete(key), ttlSeconds * 1000).unref?.();
}

export async function invalidateByPrefix(prefix) {
  try {
    if (redis) {
      const stream = redis.scanStream({ match: `${prefix}*`, count: 100 });
      const keys = [];
      for await (const chunk of stream) {
        keys.push(...chunk);
        if (keys.length >= 100) {
          await redis.del(...keys.splice(0, keys.length));
        }
      }
      if (keys.length) await redis.del(...keys);
      return;
    }
  } catch (e) {}
  // memory fallback
  for (const k of Array.from(memory.keys())) {
    if (k.startsWith(prefix)) memory.delete(k);
  }
}
