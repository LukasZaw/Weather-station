const rateLimit = require("express-rate-limit");
const slowDown = require("express-slow-down");

function createLimiter(options) {
  return rateLimit({
    windowMs: options.windowMs,
    max: options.max,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: "Too many requests" },
    skipSuccessfulRequests: false,
    skipFailedRequests: false,
    handler: (req, res, _next, opts) => {
      console.warn(
        `[RATE_LIMIT] ip=${req.ip} path=${req.originalUrl} limit=${opts.max}`
      );
      res.status(429).json({ error: "Rate limit exceeded. Try again later." });
    },
  });
}

function createSlowdown(windowMs = 15 * 60_000, delayAfter = 100) {
  return slowDown({
    windowMs,
    delayAfter,
    delayMs: (used) => (used - delayAfter) * 300,
    maxDelayMs: 2000,
  });
}

const globalLimiter = createLimiter({
  windowMs: 15 * 60_000,
  max: Number(process.env.RL_GLOBAL_MAX || 500),
});
const apiReadLimiter = createLimiter({
  windowMs: 15 * 60_000,
  max: Number(process.env.RL_READ_MAX || 120),
});

module.exports = {
  globalLimiter,
  apiReadLimiter,
  createSlowdown,
};
