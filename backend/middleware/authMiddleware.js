import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { asyncHandler } from './errorHandler.js';

export const getJwtSecret = () =>
  process.env.JWT_SECRET || 'task_mgmt_jwt_dev_secret_key_change_in_production_2026';

/**
 * Protect routes by verifying the JWT stored in the HttpOnly cookie
 * (with Authorization Bearer header fallback for API clients).
 */
export const protect = asyncHandler(async (req, res, next) => {
  let token = req.cookies?.token;

  if (!token && req.headers.authorization?.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    res.status(401);
    throw new Error('Not authorized. Please sign in to access this resource.');
  }

  let decoded;
  try {
    decoded = jwt.verify(token, getJwtSecret());
  } catch {
    res.status(401);
    throw new Error('Session expired or invalid token. Please sign in again.');
  }

  const user = await User.findOne({ id: decoded.id });
  if (!user) {
    res.status(401);
    throw new Error('User belonging to this session no longer exists.');
  }

  req.user = user;
  next();
});

/**
 * Restrict route access to users whose role matches one of the allowed roles.
 */
export const authorize = (...allowedRoles) => (req, res, next) => {
  if (!req.user) {
    res.status(401);
    return next(new Error('Not authorized. Please sign in first.'));
  }

  if (!allowedRoles.includes(req.user.role)) {
    res.status(403);
    return next(
      new Error(
        `Access denied: Role '${req.user.role}' is not authorized to perform this action.`
      )
    );
  }

  next();
};
