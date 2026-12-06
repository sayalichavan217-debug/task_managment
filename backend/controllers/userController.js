import User, { VALID_ROLES } from '../models/User.js';
import Task from '../models/Task.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import {
  USER_COLOR_PALETTE,
  PASSWORD_RULE_MESSAGE,
  isValidPasswordFormat,
  generateNextSequentialId
} from '../utils/tokenCookie.js';

// @desc    Get all team members
// @route   GET /api/users
export const getUsers = asyncHandler(async (_req, res) => {
  const users = await User.find().sort({ createdAt: 1 });
  res.status(200).json({
    success: true,
    count: users.length,
    data: users.map((u) => u.toSafeObject())
  });
});

// @desc    Get single team member by ID
// @route   GET /api/users/:id
export const getUserById = asyncHandler(async (req, res) => {
  const user = await User.findOne({ id: req.params.id });
  if (!user) {
    res.status(404);
    throw new Error(`Team member ${req.params.id} not found`);
  }

  res.status(200).json({
    success: true,
    data: user.toSafeObject()
  });
});

// @desc    Add a new team member (Admin only)
// @route   POST /api/users
export const createUser = asyncHandler(async (req, res) => {
  const { name, email, role = 'Developer', password, color } = req.body;

  if (!name || !String(name).trim() || !email || !String(email).trim()) {
    res.status(400);
    throw new Error('Name and Email are required fields');
  }

  if (role && !VALID_ROLES.includes(role)) {
    res.status(400);
    throw new Error(`Invalid role. Must be one of: ${VALID_ROLES.join(', ')}`);
  }

  if (password !== undefined && String(password).trim() !== '' && !isValidPasswordFormat(String(password))) {
    res.status(400);
    throw new Error(PASSWORD_RULE_MESSAGE);
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const existingEmail = await User.findOne({ email: normalizedEmail });
  if (existingEmail) {
    res.status(409);
    throw new Error('A team member with this email already exists');
  }

  const existingCount = await User.countDocuments();
  const nextId = await generateNextSequentialId(User, 'USR', 100);
  const defaultColor = USER_COLOR_PALETTE[existingCount % USER_COLOR_PALETTE.length];

  const user = await User.create({
    id: nextId,
    name: String(name).trim(),
    email: normalizedEmail,
    password: password && String(password).trim() ? String(password) : 'user1234',
    role: role || 'Developer',
    color: color || defaultColor
  });

  res.status(201).json({
    success: true,
    data: user.toSafeObject()
  });
});

// @desc    Update team member details or role (Admin only)
// @route   PUT /api/users/:id
export const updateUser = asyncHandler(async (req, res) => {
  const user = await User.findOne({ id: req.params.id });
  if (!user) {
    res.status(404);
    throw new Error(`Team member ${req.params.id} not found`);
  }

  const { name, email, role, color, password } = req.body;
  const previousName = user.name;

  if (name !== undefined) {
    if (!String(name).trim()) {
      res.status(400);
      throw new Error('Member name cannot be empty');
    }
    user.name = String(name).trim();
  }

  if (email !== undefined) {
    const normalizedEmail = String(email).trim().toLowerCase();
    if (!normalizedEmail) {
      res.status(400);
      throw new Error('Member email cannot be empty');
    }
    const existingEmail = await User.findOne({ email: normalizedEmail, id: { $ne: user.id } });
    if (existingEmail) {
      res.status(409);
      throw new Error('A team member with this email already exists');
    }
    user.email = normalizedEmail;
  }

  if (role !== undefined) {
    if (!VALID_ROLES.includes(role)) {
      res.status(400);
      throw new Error(`Invalid role. Must be one of: ${VALID_ROLES.join(', ')}`);
    }
    user.role = role;
  }

  if (color !== undefined && color) {
    user.color = color;
  }

  if (password !== undefined && String(password).trim() !== '') {
    if (!isValidPasswordFormat(String(password))) {
      res.status(400);
      throw new Error(PASSWORD_RULE_MESSAGE);
    }
    user.password = String(password);
  }

  await user.save();

  if (user.name !== previousName) {
    await Task.updateMany({ assigneeId: user.id }, { $set: { assignee: user.name } });
  }

  res.status(200).json({
    success: true,
    data: user.toSafeObject()
  });
});

// @desc    Delete a team member (Admin only, if they have no assigned tasks)
// @route   DELETE /api/users/:id
export const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findOne({ id: req.params.id });
  if (!user) {
    res.status(404);
    throw new Error(`Team member ${req.params.id} not found`);
  }

  if (req.user?.id === user.id) {
    res.status(400);
    throw new Error('You cannot delete your own active account');
  }

  const assignedCount = await Task.countDocuments({
    $or: [{ assigneeId: user.id }, { assignee: user.id }, { assignee: user.name }]
  });

  if (assignedCount > 0) {
    res.status(400);
    throw new Error(
      `${user.name} has ${assignedCount} assigned task(s). Please reassign or delete them first.`
    );
  }

  await user.deleteOne();
  res.status(200).json({
    success: true,
    message: `${user.name} was removed from the team`,
    data: { id: user.id }
  });
});
