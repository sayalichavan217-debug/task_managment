import jwt from 'jsonwebtoken';
import { getJwtSecret } from '../middleware/authMiddleware.js';

export const PASSWORD_RULE_MESSAGE =
  'Password must contain exactly 4 letters and 4 numbers (e.g. pass1234)';

export const isValidPasswordFormat = (password) => {
  if (typeof password !== 'string' || password.length !== 8) return false;
  if (!/^[A-Za-z0-9]{8}$/.test(password)) return false;
  const letters = (password.match(/[A-Za-z]/g) || []).length;
  const digits = (password.match(/[0-9]/g) || []).length;
  return letters === 4 && digits === 4;
};

export const USER_COLOR_PALETTE = [
  '#3B82F6',
  '#7C3AED',
  '#059669',
  '#DC2626',
  '#D97706',
  '#0891B2',
  '#DB2777',
  '#4F46E5',
  '#16A34A',
  '#9333EA'
];

export const generateNextSequentialId = async (Model, prefix, defaultStart = 100) => {
  const docs = await Model.find({}, 'id').lean();
  const pattern = new RegExp(`^${prefix}-(\\d+)$`, 'i');
  const numbers = docs
    .map((doc) => {
      const match = String(doc.id || '').match(pattern);
      return match ? parseInt(match[1], 10) : 0;
    })
    .filter((n) => !Number.isNaN(n));

  const maxNum = numbers.length > 0 ? Math.max(...numbers) : defaultStart;
  return `${prefix}-${maxNum + 1}`;
};

export const signJwtToken = (user) => {
  return jwt.sign(
    { id: user.id, role: user.role },
    getJwtSecret(),
    { expiresIn: process.env.JWT_EXPIRE || '7d' }
  );
};

export const sendTokenCookie = (res, user, statusCode = 200, message) => {
  const token = signJwtToken(user);
  const cookieDays = Number(process.env.JWT_COOKIE_EXPIRE) || 7;
  const isProd = process.env.NODE_ENV === 'production';

  res.cookie('token', token, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'strict' : 'lax',
    maxAge: cookieDays * 24 * 60 * 60 * 1000,
    path: '/'
  });

  const payload = {
    success: true,
    ...(message ? { message } : {}),
    data: typeof user.toSafeObject === 'function' ? user.toSafeObject() : user
  };

  res.status(statusCode).json(payload);
};

export const clearTokenCookie = (res) => {
  const isProd = process.env.NODE_ENV === 'production';
  res.cookie('token', '', {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'strict' : 'lax',
    expires: new Date(0),
    path: '/'
  });
};
