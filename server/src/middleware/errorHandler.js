export function notFound(req, res) {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
}

export function errorHandler(error, _req, res, _next) {
  const status = Number(error.status) || (error.name === 'CastError' ? 400 : error.name === 'ValidationError' ? 400 : 500);
  if (status >= 500) {
    console.error('[GeoPerspective API]', error);
  }
  const payload = {
    error: status >= 500 ? 'The intelligence service encountered an unexpected error.' : error.message || 'Request failed.',
  };
  if (error.name === 'ValidationError' && error.errors) {
    payload.details = Object.values(error.errors).map((item) => item.message);
  }
  res.status(status).json(payload);
}
