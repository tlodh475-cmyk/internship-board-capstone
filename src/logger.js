'use strict';
// JSON-lines logger with redaction. One line per event, easy to search on any host.
const SENSITIVE = /pass(word)?|token|secret|authori[sz]ation|cookie|e-?mail|phone|api[-_]?key|name$|message$/i;

/**
 * Return a copy of value where every key that matches SENSITIVE (at any depth) is replaced by '[redacted]'.
 * Arrays and nested objects are walked. Strings, numbers and null pass through. The input is not changed.
 */
function redact(value) {
  if (Array.isArray(value)) {
    return value.map((item) => redact(item));
  }
  if (value !== null && typeof value === 'object') {
    const copy = {};
    for (const [key, val] of Object.entries(value)) {
      if (SENSITIVE.test(key)) {
        copy[key] = '[redacted]';
      } else {
        copy[key] = redact(val);
      }
    }
    return copy;
  }
  return value;
}

/**
 * createLogger({ write, level }) -> { debug, info, warn, error }
 * Each call write()s one JSON string: { time, level, msg, ...redact(fields) }
 * Levels below `level` are skipped (debug < info < warn < error).
 */
function createLogger({ write = (line) => process.stdout.write(line + '\n'), level = 'info', now = () => new Date().toISOString() } = {}) {
  const order = ['debug', 'info', 'warn', 'error'];
  const minIdx = order.indexOf(level) === -1 ? 1 : order.indexOf(level);

  const log = (lvl) => (msg, fields = {}) => {
    if (order.indexOf(lvl) < minIdx) return;
    const entry = {
      time: now(),
      level: lvl,
      msg,
      ...redact(fields),
    };
    write(JSON.stringify(entry));
  };

  return { debug: log('debug'), info: log('info'), warn: log('warn'), error: log('error') };
}

/**
 * Express middleware: one line per request when the response finishes:
 * { msg: 'request', method, path, status, duration_ms, request_id }
 * Use req.path (no query string: queries can hold emails or search terms).
 */
function requestLogger(logger) {
  return function (req, res, next) {
    const started = process.hrtime.bigint();
    res.on('finish', () => {
      const durationMs = Math.round((Number(process.hrtime.bigint() - started) / 1e6) * 10) / 10;
      const status = res.statusCode;
      const fields = {
        method: req.method,
        path: req.path,
        status,
        duration_ms: durationMs,
        request_id: req.id,
      };
      if (status >= 500) {
        logger.error('request', fields);
      } else if (status >= 400) {
        logger.warn('request', fields);
      } else {
        logger.info('request', fields);
      }
    });
    next();
  };
}

module.exports = { redact, createLogger, requestLogger, SENSITIVE };
