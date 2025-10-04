import { NotFoundException } from '../utils/errors.util.js';

const notFoundHandler = (req, res, next) => {
  const error = new NotFoundException(`Route not found: ${req.method} ${req.originalUrl}`);
  next(error);
};

export default notFoundHandler;
