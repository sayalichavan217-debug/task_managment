import User from '../models/User.js';
import Task from '../models/Task.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const USER_COLOR_PALETTE = [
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

// @desc    Get all team members
// @route   GET /api/users
export const getUsers = asyncHandler(async (_req, res) => {
  const users = await User.find().sort({ createdAt: 1 });
  res.status(200).json({
    success: true,
    count: users.length,
    data: users
  });
});

// @desc    Add a new team member
// @route   POST /api/users
export const createUser = asyncHandler(async (req, res) => {
  const { name, email, color } = req.body;

  if (!name || !String(name).trim() || !email || !String(email).trim()) {
    res.status(400);
    throw new Error('Name and Email are required fields');
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  const existingEmail = await User.findOne({ email: normalizedEmail });
  if (existingEmail) {
    res.status(409);
    throw new Error('A team member with this email already exists');
  }

  const existingUsers = await User.find({}, 'id').lean();
  const existingNumbers = existingUsers
    .map((u) => {
      const match = String(u.id || '').match(/^USR-(\d+)$/i);
      return match ? parseInt(match[1], 10) : 0;
    })
    .filter((n) => !Number.isNaN(n));

  const maxNum = existingNumbers.length > 0 ? Math.max(...existingNumbers) : 100;
  const nextId = `USR-${maxNum + 1}`;
  const defaultColor = USER_COLOR_PALETTE[existingUsers.length % USER_COLOR_PALETTE.length];

  const user = await User.create({
    id: nextId,
    name: String(name).trim(),
    email: normalizedEmail,
    color: color || defaultColor
  });

  res.status(201).json({
    success: true,
    data: user
  });
});

// @desc    Delete a team member (only if they have no assigned tasks)
// @route   DELETE /api/users/:id
export const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findOne({ id: req.params.id });
  if (!user) {
    res.status(404);
    throw new Error(`Team member ${req.params.id} not found`);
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
