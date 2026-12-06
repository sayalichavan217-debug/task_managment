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

const getGoogleOAuthConfig = () => ({
  clientId: process.env.GOOGLE_CLIENT_ID || '',
  clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
  redirectUri:
    process.env.GOOGLE_REDIRECT_URI || 'http://localhost:5000/api/auth/google/callback',
  clientUrl: (process.env.CLIENT_URL || 'http://localhost:5173').split(',')[0].trim()
});

const VALID_AUTH_PROVIDERS = ['google', 'microsoft', 'apple', 'slack', 'passkey'];

const findOrCreateProviderUser = async ({ provider = 'google', email, name, providerId = '' }) => {
  const normalizedEmail = String(email).trim().toLowerCase();
  let user = await User.findOne({ email: normalizedEmail });

  if (!user) {
    const totalUsers = await User.countDocuments();
    const nextId = await generateNextSequentialId(User, 'USR', 100);
    const defaultColor = USER_COLOR_PALETTE[totalUsers % USER_COLOR_PALETTE.length];
    const derivedName =
      (name && String(name).trim()) ||
      normalizedEmail
        .split('@')[0]
        .replace(/[._-]+/g, ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase());

    user = await User.create({
      id: nextId,
      name: derivedName,
      email: normalizedEmail,
      role: 'Developer',
      authProvider: provider,
      googleId: provider === 'google' ? String(providerId || '') : '',
      providerId: String(providerId || ''),
      color: defaultColor
    });
  } else {
    let changed = false;
    if (providerId && !user.providerId) {
      user.providerId = String(providerId);
      changed = true;
    }
    if (provider === 'google' && providerId && !user.googleId) {
      user.googleId = String(providerId);
      changed = true;
    }
    if (changed) await user.save();
  }

  return user;
};

// @desc    Check whether Google OAuth2 client credentials are configured
// @route   GET /api/auth/google/config
export const getGoogleAuthConfig = asyncHandler(async (_req, res) => {
  const { clientId, clientSecret } = getGoogleOAuthConfig();
  res.status(200).json({
    success: true,
    oauthEnabled: Boolean(clientId && clientSecret)
  });
});

// @desc    Redirect to Google OAuth2 consent screen (when configured)
// @route   GET /api/auth/google
export const googleOAuthRedirect = asyncHandler(async (_req, res) => {
  const { clientId, clientSecret, redirectUri } = getGoogleOAuthConfig();
  if (!clientId || !clientSecret) {
    res.status(400);
    throw new Error('Google OAuth client credentials are not configured on the server');
  }

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: 'openid email profile',
    prompt: 'select_account'
  });

  res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`);
});

// @desc    Handle Google OAuth2 callback
// @route   GET /api/auth/google/callback
export const googleOAuthCallback = asyncHandler(async (req, res) => {
  const { code } = req.query;
  const { clientId, clientSecret, redirectUri, clientUrl } = getGoogleOAuthConfig();

  if (!code || !clientId || !clientSecret) {
    return res.redirect(`${clientUrl}/?authError=google_auth_failed`);
  }

  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code: String(code),
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      grant_type: 'authorization_code'
    })
  });

  const tokenData = await tokenRes.json();
  if (!tokenData.access_token) {
    return res.redirect(`${clientUrl}/?authError=google_token_failed`);
  }

  const profileRes = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
    headers: { Authorization: `Bearer ${tokenData.access_token}` }
  });
  const profile = await profileRes.json();

  if (!profile.email) {
    return res.redirect(`${clientUrl}/?authError=google_email_missing`);
  }

  const user = await findOrCreateProviderUser({
    provider: 'google',
    email: profile.email,
    name: profile.name,
    providerId: profile.id
  });

  const isProd = process.env.NODE_ENV === 'production';
  const cookieDays = Number(process.env.JWT_COOKIE_EXPIRE) || 7;
  const { signJwtToken } = await import('../utils/tokenCookie.js');
  const jwtToken = signJwtToken(user);

  res.cookie('token', jwtToken, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'strict' : 'lax',
    maxAge: cookieDays * 24 * 60 * 60 * 1000,
    path: '/'
  });

  res.redirect(clientUrl);
});

// @desc    Connect / Sign in with Google account and set HttpOnly JWT cookie
// @route   POST /api/auth/google
export const googleAuth = asyncHandler(async (req, res) => {
  const { email, name, googleId } = req.body;

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim())) {
    res.status(400);
    throw new Error('Please provide a valid Google email address');
  }

  const user = await findOrCreateProviderUser({
    provider: 'google',
    email,
    name,
    providerId: googleId
  });
  sendTokenCookie(res, user, 200, 'Connected with Google');
});

// @desc    Connect / Sign in with Passkey, Google, Microsoft, Apple, or Slack
// @route   POST /api/auth/social
export const socialAuth = asyncHandler(async (req, res) => {
  const { provider = 'google', email, name, providerId } = req.body;
  const normalizedProvider = String(provider).trim().toLowerCase();

  if (!VALID_AUTH_PROVIDERS.includes(normalizedProvider)) {
    res.status(400);
    throw new Error(`Unsupported auth provider. Must be one of: ${VALID_AUTH_PROVIDERS.join(', ')}`);
  }

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim())) {
    res.status(400);
    throw new Error('Please provide a valid email address');
  }

  const user = await findOrCreateProviderUser({
    provider: normalizedProvider,
    email,
    name,
    providerId
  });
  sendTokenCookie(res, user, 200, `Connected with ${normalizedProvider}`);
});
