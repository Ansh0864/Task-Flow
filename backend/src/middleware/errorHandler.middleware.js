const logger = require('../utils/logger');

const errorHandler = (err, req, res, next) => {
  logger.error('Unhandled error captured', {
    message: err.message,
    stack: err.stack,
    path: req.path,
    method: req.method,
  });

 
  if (err.code === 11000) {
    return res.status(409).json({
      success: false,
      message: 'Resource already exists',
      errors: [{ field: 'email', message: 'Email already in use' }],
    });
  }

  if (err.name === 'ValidationError') {
    const formattedErrors = Object.keys(err.errors).map(field => ({
      field: field,
      message: err.errors[field].message
    }));
    return res.status(422).json({
      success: false,
      message: 'Validation failed',
      errors: formattedErrors
    });
  }

  const statusCode = err.statusCode || 500;
  const message =
    process.env.NODE_ENV === 'production' && statusCode === 500
      ? 'Internal server error'
      : err.message || 'Internal server error';

  return res.status(statusCode).json({ success: false, message });
};

module.exports = { errorHandler };