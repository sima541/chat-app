/* eslint-disable no-unused-vars */

// 404 handler — placed after all routes
function notFoundHandler(req, res) {
  res.status(404).json({ ok: false, error: `Route not found: ${req.method} ${req.originalUrl}` });
}

// Central error handler — placed last so any `next(err)` lands here
function errorHandler(err, req, res, next) {
  console.error('Unhandled error:', err);
  const status = err.status || 500;
  res.status(status).json({
    ok: false,
    error: status === 500 ? 'Internal server error' : err.message,
  });
}

module.exports = { notFoundHandler, errorHandler };
