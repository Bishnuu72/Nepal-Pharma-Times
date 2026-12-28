export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

export function errorHandler(err, _req, res, _next) {
  const status =
    err.statusCode ||
    (err.name === 'MulterError' || /^(Only .* allowed|CV must be)/.test(err.message || '') ? 400 : 500);
  if (status >= 500) {
    console.error('[Server Error]', err);
  }
  res.status(status).json({
    success: false,
    message: err.message || 'Internal server error',
  });
}

