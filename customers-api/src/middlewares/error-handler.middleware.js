import { HttpStatus } from '../utils/http-status.util.js';

const errorHandler = (err, req, res, next) => {
  console.error(err);
  const statusCode = err.statusCode || HttpStatus.INTERNAL_SERVER_ERROR;
  const message = err.message || 'Internal Server Error';
  res.status(statusCode).json({ error: message });
};

export default errorHandler;
