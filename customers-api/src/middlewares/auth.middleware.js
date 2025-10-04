import { HttpStatus } from '../utils/http-status.util.js';

export const authTokenHandler = (req, res, next) => {
    const token = req.headers['authorization']?.split(' ')[1];
    if (token && token === process.env.SERVICE_TOKEN) {
        next();
    } else {
        res.status(HttpStatus.UNAUTHORIZED).json({
          message: 'Unauthorized: Invalid or missing token.',
        });
    }
};
