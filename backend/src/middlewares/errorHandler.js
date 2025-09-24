export const errorHandler = (err, req, res, next) => {
  console.error('Error:', err);

  
  if (err.name === 'MulterError') {
    let message = 'File upload error';
    
    switch (err.code) {
      case 'LIMIT_FILE_SIZE':
        message = 'File size is too large. Maximum allowed size is 50MB.';
        break;
      case 'LIMIT_UNEXPECTED_FILE':
        message = 'Unexpected field name in form data.';
        break;
      default:
        message = `File upload error: ${err.message}`;
    }
    
    return res.status(400).json({ error: message });
  }

  
  if (err.code) {
    switch (err.code) {
      case '23505': 
        return res.status(409).json({
          error: 'Resource already exists',
          message: err.message
        });
      case '23503': 
        return res.status(400).json({
          error: 'Invalid reference',
          message: err.message
        });
      case '42P01': 
        return res.status(500).json({
          error: 'Database configuration error',
          message: 'Please check database setup'
        });
    }
  }

  
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      error: 'Invalid token'
    });
  }

  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({
      error: 'Token expired'
    });
  }

  
  if (err.name === 'ValidationError') {
    return res.status(400).json({
      error: 'Validation failed',
      details: err.errors
    });
  }

  
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      error: 'Invalid JSON format',
      message: 'Please check your request body format'
    });
  }

  
  const status = err.status || err.statusCode || 500;
  const message = err.message || 'Internal server error';

  res.status(status).json({
    error: message,
    ...(process.env.NODE_ENV === 'development' && { 
      stack: err.stack,
      details: err 
    })
  });
};

export const notFoundHandler = (req, res) => {
  res.status(404).json({ 
    error: 'Route not found',
    path: req.originalUrl,
    method: req.method
  });
};
