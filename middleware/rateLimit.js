const rateLimit = require("express-rate-limit");
const slowDown = require("express-slow-down");

const WINDOW_MINUTES = Number(process.env.RL_WINDOW_MINUTES || 5);
const WINDOW_MS = WINDOW_MINUTES * 60_000;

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

function createSlowdown(delayAfter = 50) {
  return slowDown({
    windowMs: WINDOW_MS,
    delayAfter,
    delayMs: (used) => (used - delayAfter) * 100,
    maxDelayMs: 2000,
  });
}

const globalLimiter = createLimiter({
  windowMs: WINDOW_MS,
  max: Number(process.env.RL_GLOBAL_MAX || 500),
});

const apiReadLimiter = createLimiter({
  windowMs: WINDOW_MS,
  max: Number(process.env.RL_READ_MAX || 120),
});

module.exports = {
  globalLimiter,
  apiReadLimiter,
  createSlowdown,
};
