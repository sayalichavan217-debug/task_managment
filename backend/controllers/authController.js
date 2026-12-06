import crypto from 'crypto';
import User, { VALID_ROLES } from '../models/User.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import {
  USER_COLOR_PALETTE,
  PASSWORD_RULE_MESSAGE,
  isValidPasswordFormat,
  generateNextSequentialId,
  sendTokenCookie,
  clearTokenCookie
} from '../utils/tokenCookie.js';

// @desc    Register a new user account and set HttpOnly JWT cookie
// @route   POST /api/auth/register
export const register = asyncHandler(async (req, res) => {
  const { name, email, password, role, color } = req.body;

  if (!name || !String(name).trim() || !email || !String(email).trim() || !password) {
    res.status(400);
    throw new Error('Name, email, and password are required');
  }

  if (!isValidPasswordFormat(String(password))) {
    res.status(400);
    throw new Error(PASSWORD_RULE_MESSAGE);
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) {
    res.status(409);
    throw new Error('An account with this email already exists');
  }

  const requestedRole = role ? String(role).trim() : 'Developer';
  if (!VALID_ROLES.includes(requestedRole)) {
    res.status(400);
    throw new Error(`Invalid role. Must be one of: ${VALID_ROLES.join(', ')}`);
  }

  const totalUsers = await User.countDocuments();
  const nextId = await generateNextSequentialId(User, 'USR', 100);
  const defaultColor = USER_COLOR_PALETTE[totalUsers % USER_COLOR_PALETTE.length];

  const user = await User.create({
    id: nextId,
    name: String(name).trim(),
    email: normalizedEmail,
    password: String(password),
    role: requestedRole,
    color: color || defaultColor
  });

  sendTokenCookie(res, user, 201, 'Registration successful');
});

// @desc    Authenticate user and set HttpOnly JWT cookie
// @route   POST /api/auth/login
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !String(email).trim() || !password) {
    res.status(400);
    throw new Error('Email and password are required');
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail }).select('+password');

  if (!user || !(await user.matchPassword(String(password)))) {
    res.status(401);
    throw new Error('Invalid email or password');
  }

  sendTokenCookie(res, user, 200, 'Login successful');
});

// @desc    Logout user and clear HttpOnly JWT cookie
// @route   POST /api/auth/logout
export const logout = asyncHandler(async (_req, res) => {
  clearTokenCookie(res);
  res.status(200).json({
    success: true,
    message: 'Logged out successfully'
  });
});

// @desc    Get currently authenticated user profile
// @route   GET /api/auth/me
export const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    data: req.user.toSafeObject()
  });
});

// @desc    Update authenticated user's UI preferences in MongoDB
// @route   PATCH /api/auth/preferences
export const updatePreferences = asyncHandler(async (req, res) => {
  const { theme, sidebarCollapsed } = req.body;
  const user = await User.findOne({ id: req.user.id });

  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  user.preferences = user.preferences || {};
  if (theme === 'light' || theme === 'dark') {
    user.preferences.theme = theme;
  }
  if (typeof sidebarCollapsed === 'boolean') {
    user.preferences.sidebarCollapsed = sidebarCollapsed;
  }

  await user.save();
  res.status(200).json({
    success: true,
    data: user.toSafeObject()
  });
});

// @desc    Generate password reset token for forgot-password flow
// @route   POST /api/auth/forgot-password
export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  if (!email || !String(email).trim()) {
    res.status(400);
    throw new Error('Please provide your registered email address');
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail });

  if (!user) {
    res.status(404);
    throw new Error('No account found with that email address');
  }

  const resetToken = user.getResetPasswordToken();
  await user.save({ validateBeforeSave: false });

  res.status(200).json({
    success: true,
    message: 'Password reset token generated. Use it within 15 minutes to set a new password.',
    // Returned in dev/local mode because external SMTP is not configured
    resetToken
  });
});

// @desc    Reset password using token
// @route   POST /api/auth/reset-password/:token
export const resetPassword = asyncHandler(async (req, res) => {
  const { password } = req.body;
  const rawToken = req.params.token;

  if (!rawToken) {
    res.status(400);
    throw new Error('Reset token is required');
  }

  if (!password || !isValidPasswordFormat(String(password))) {
    res.status(400);
    throw new Error(PASSWORD_RULE_MESSAGE);
  }

  const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex');

  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpire: { $gt: Date.now() }
  }).select('+password +resetPasswordToken +resetPasswordExpire');

  if (!user) {
    res.status(400);
    throw new Error('Invalid or expired password reset token');
  }

  user.password = String(password);
  user.resetPasswordToken = undefined;
  user.resetPasswordExpire = undefined;
  await user.save();

  sendTokenCookie(res, user, 200, 'Password reset successful');
});
