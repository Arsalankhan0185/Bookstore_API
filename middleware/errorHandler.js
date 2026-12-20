// Runs when no route matched the request
const notFound = (req, res, next) => {
  const err = new Error(`Route not found: ${req.method} ${req.originalUrl}`);
  err.status = 404;
  next(err);
};

// Global error handler - every error ends up here and goes out as JSON
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  let status = err.status || err.statusCode || 500;
  let message = err.message || 'Something went wrong';

  // mongoose validation failed (missing field, price < 0 etc.)
  if (err.name === 'ValidationError') {
    status = 400;
    message = Object.values(err.errors)
      .map((e) => e.message)
      .join(', ');
  }

  // bad ObjectId or a value of the wrong type
  if (err.name === 'CastError') {
    status = 400;
    message = `Invalid value for "${err.path}": ${err.value}`;
  }

  // malformed JSON in the request body
  if (err.type === 'entity.parse.failed') {
    status = 400;
    message = 'Request body contains invalid JSON';
  }

  // database connection problems
  if (err.name === 'MongooseServerSelectionError' || err.name === 'MongoNetworkError') {
    status = 503;
    message = 'Database is not reachable right now';
  }

  if (status >= 500) {
    console.error(err);
  }

  res.status(status).json({
    success: false,
    status,
    message
  });
};

module.exports = { notFound, errorHandler };
