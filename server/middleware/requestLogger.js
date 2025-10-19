import crypto from 'crypto';
import logger from '../utils/logger.js';

export default function requestLogger(req, res, next) {
  const requestId = crypto.randomUUID ? crypto.randomUUID() : crypto.randomBytes(16).toString('hex');
  const start = process.hrtime.bigint();
  req.id = requestId;

  res.on('finish', () => {
    const durationNs = Number(process.hrtime.bigint() - start);
    const durationMs = Math.round(durationNs / 1e6);

    logger.info('HTTP Request', {
      requestId,
      method: req.method,
      url: req.originalUrl || req.url,
      status: res.statusCode,
      durationMs,
      user: req.user ? String(req.user._id) : undefined,
      ip: req.ip,
      userAgent: req.get('user-agent')
    });
  });

  next();
}
