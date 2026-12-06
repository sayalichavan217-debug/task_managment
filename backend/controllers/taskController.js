import mongoose from 'mongoose';
import Task, { VALID_STATUSES } from '../models/Task.js';
import User from '../models/User.js';
import Project from '../models/Project.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { resetDatabaseToMockData } from '../utils/seedData.js';

const LEGACY_USER_MAP = {
  sarah: 'USR-101',
  alex: 'USR-102',
  david: 'USR-103',
  elena: 'USR-104'
};

/**
 * Find a task by custom issue key (e.g. KAN-101) or MongoDB ObjectId.
 */
const findTaskByIdentifier = async (identifier) => {
  if (mongoose.Types.ObjectId.isValid(identifier) && /^[a-f\d]{24}$/i.test(identifier)) {
    return Task.findOne({ $or: [{ id: identifier }, { _id: identifier }] });
  }
  return Task.findOne({ id: identifier });
};

/**
 * Generate next sequential Jira-style issue key for a project (e.g. KAN-109).
 */
const generateNextIssueKey = async (prefix = 'KAN') => {
  const safePrefix = String(prefix || 'KAN').toUpperCase();
  const existingTasks = await Task.find({}, 'id').lean();
  const pattern = new RegExp(`^${safePrefix}-(\\d+)$`, 'i');
  const numbers = existingTasks
    .map((t) => {
      const match = String(t.id || '').match(pattern);
      return match ? parseInt(match[1], 10) : 0;
    })
    .filter((n) => !Number.isNaN(n));

  const maxNum = numbers.length > 0 ? Math.max(...numbers) : 100;
  return `${safePrefix}-${maxNum + 1}`;
};

/**
 * Resolve assigneeId and assignee display name against Users collection.
 */
const resolveAssigneeInfo = async (assigneeIdInput, assigneeNameInput) => {
  if (!assigneeIdInput || assigneeIdInput === 'unassigned') {
    if (assigneeNameInput && assigneeNameInput !== 'Unassigned') {
      const byName = await User.findOne({
        name: { $regex: new RegExp(`^${assigneeNameInput.trim()}$`, 'i') }
      }).lean();
      if (byName) {
        return { assigneeId: byName.id, assignee: byName.name };
      }
      return { assigneeId: '', assignee: assigneeNameInput.trim() };
    }
    return { assigneeId: '', assignee: 'Unassigned' };
  }

  const normalizedId = LEGACY_USER_MAP[assigneeIdInput] || assigneeIdInput;
  const user = await User.findOne({
    $or: [
      { id: normalizedId },
      { name: { $regex: new RegExp(`^${String(assigneeIdInput).trim()}$`, 'i') } }
    ]
  }).lean();

  if (user) {
    return { assigneeId: user.id, assignee: user.name };
  }

  return {
    assigneeId: String(assigneeIdInput),
    assignee: assigneeNameInput || 'Unassigned'
  };
};

// @desc    Get all tasks (with optional filters including projectId)
// @route   GET /api/tasks
export const getTasks = asyncHandler(async (req, res) => {
  const { projectId, columnId, status, priority, issueType, assigneeId, search } = req.query;
  const filter = {};

  if (projectId && projectId !== 'all') {
    filter.projectId = projectId;
  }

  const statusFilter = columnId || status;
  if (statusFilter && statusFilter !== 'all') {
    filter.columnId = statusFilter;
  }
  if (priority && priority !== 'all') {
    filter.priority = priority;
  }
  if (issueType && issueType !== 'all') {
    filter.issueType = issueType;
  }
  if (assigneeId && assigneeId !== 'all') {
    if (assigneeId === 'unassigned') {
      filter.$or = [{ assigneeId: '' }, { assigneeId: 'unassigned' }, { assigneeId: { $exists: false } }];
    } else {
      filter.assigneeId = assigneeId;
    }
  }
  if (search && search.trim()) {
    const regex = new RegExp(search.trim(), 'i');
    filter.$and = [
      ...(filter.$and || []),
      {
        $or: [{ title: regex }, { description: regex }, { id: regex }, { tags: regex }]
      }
    ];
  }

  const tasks = await Task.find(filter).sort({ order: 1, createdAt: -1 });
  res.status(200).json({
    success: true,
    count: tasks.length,
    data: tasks
  });
});

// @desc    Get single task by key or MongoDB _id
// @route   GET /api/tasks/:id
export const getTaskById = asyncHandler(async (req, res) => {
  const task = await findTaskByIdentifier(req.params.id);
  if (!task) {
    res.status(404);
    throw new Error(`Task ${req.params.id} not found`);
  }

  res.status(200).json({
    success: true,
    data: task
  });
});

// @desc    Create a new task
// @route   POST /api/tasks
export const createTask = asyncHandler(async (req, res) => {
  const {
    id,
    title,
    description = '',
    columnId,
    status,
    issueType = 'task',
    priority = 'medium',
    assigneeId = '',
    assignee,
    projectId,
    tags = [],
    storyPoints = 1,
    dueDate = '',
    subtasks = [],
    comments = []
  } = req.body;

  if (!title || !String(title).trim()) {
    res.status(400);
    throw new Error('Task title is required');
  }

  let resolvedProject = null;
  if (projectId && String(projectId).trim() && projectId !== 'all') {
    resolvedProject = await Project.findOne({ id: String(projectId).trim() }).lean();
    if (!resolvedProject) {
      res.status(404);
      throw new Error(`Project ${projectId} not found`);
    }
  } else {
    resolvedProject = await Project.findOne().sort({ createdAt: 1 }).lean();
  }

  const finalProjectId = resolvedProject?.id || 'PRJ-101';
  const keyPrefix = resolvedProject?.key || 'KAN';

  const targetStatus = columnId || status || 'todo';
  const taskKey = id && String(id).trim() ? String(id).trim() : await generateNextIssueKey(keyPrefix);
  const resolvedAssignee = await resolveAssigneeInfo(assigneeId, assignee);

  const sanitizedTags = Array.isArray(tags)
    ? tags.map((t) => String(t).trim()).filter(Boolean)
    : [];

  const task = await Task.create({
    id: taskKey,
    title: String(title).trim(),
    description: String(description || '').trim(),
    columnId: targetStatus,
    status: targetStatus,
    issueType,
    priority,
    assigneeId: resolvedAssignee.assigneeId,
    assignee: resolvedAssignee.assignee,
    projectId: finalProjectId,
    reporterId: req.user?.id || '',
    reporter: req.user?.name || '',
    tags: sanitizedTags,
    storyPoints: Number(storyPoints) || 1,
    dueDate: dueDate || '',
    order: 0,
    subtasks: Array.isArray(subtasks) ? subtasks : [],
    comments: Array.isArray(comments) ? comments : []
  });

  res.status(201).json({
    success: true,
    data: task
  });
});

// @desc    Update task details
// @route   PUT /api/tasks/:id
export const updateTask = asyncHandler(async (req, res) => {
  const task = await findTaskByIdentifier(req.params.id);
  if (!task) {
    res.status(404);
    throw new Error(`Task ${req.params.id} not found`);
  }

  const updates = { ...req.body };

  if (updates.title !== undefined) {
    if (!String(updates.title).trim()) {
      res.status(400);
      throw new Error('Task title cannot be empty');
    }
    task.title = String(updates.title).trim();
  }

  if (updates.description !== undefined) {
    task.description = String(updates.description).trim();
  }

  if (updates.columnId !== undefined || updates.status !== undefined) {
    const nextStatus = updates.columnId || updates.status;
    task.columnId = nextStatus;
    task.status = nextStatus;
  }

  if (updates.projectId !== undefined && String(updates.projectId).trim()) {
    const targetProject = await Project.findOne({ id: String(updates.projectId).trim() }).lean();
    if (!targetProject) {
      res.status(404);
      throw new Error(`Project ${updates.projectId} not found`);
    }
    task.projectId = targetProject.id;
  }

  if (updates.issueType !== undefined) task.issueType = updates.issueType;
  if (updates.priority !== undefined) task.priority = updates.priority;
  if (updates.storyPoints !== undefined) task.storyPoints = Number(updates.storyPoints) || 1;
  if (updates.dueDate !== undefined) task.dueDate = updates.dueDate || '';
  if (updates.order !== undefined) task.order = Number(updates.order) || 0;

  if (updates.tags !== undefined) {
    task.tags = Array.isArray(updates.tags)
      ? updates.tags.map((t) => String(t).trim()).filter(Boolean)
      : [];
  }

  if (updates.assigneeId !== undefined || updates.assignee !== undefined) {
    const resolved = await resolveAssigneeInfo(updates.assigneeId, updates.assignee);
    task.assigneeId = resolved.assigneeId;
    task.assignee = resolved.assignee;
  }

  if (updates.subtasks !== undefined && Array.isArray(updates.subtasks)) {
    task.subtasks = updates.subtasks;
  }

  if (updates.comments !== undefined && Array.isArray(updates.comments)) {
    task.comments = updates.comments;
  }

  const updatedTask = await task.save();
  res.status(200).json({
    success: true,
    data: updatedTask
  });
});

// @desc    Update task status / move between Kanban columns
// @route   PATCH /api/tasks/:id/status
export const updateTaskStatus = asyncHandler(async (req, res) => {
  const task = await findTaskByIdentifier(req.params.id);
  if (!task) {
    res.status(404);
    throw new Error(`Task ${req.params.id} not found`);
  }

  const targetColumnId = req.body.columnId || req.body.status;
  if (!targetColumnId || !VALID_STATUSES.includes(targetColumnId)) {
    res.status(400);
    throw new Error(`Invalid status. Must be one of: ${VALID_STATUSES.join(', ')}`);
  }

  task.columnId = targetColumnId;
  task.status = targetColumnId;

  const { newIndex } = req.body;
  if (newIndex !== null && newIndex !== undefined && Number.isInteger(Number(newIndex))) {
    const columnTasks = await Task.find({
      columnId: targetColumnId,
      projectId: task.projectId,
      id: { $ne: task.id }
    }).sort({ order: 1, createdAt: -1 });

    const clamped = Math.max(0, Math.min(Number(newIndex), columnTasks.length));
    columnTasks.splice(clamped, 0, task);

    await Promise.all(
      columnTasks.map((colTask, idx) => {
        if (colTask.id === task.id) {
          task.order = idx;
          return task.save();
        }
        if (colTask.order !== idx) {
          colTask.order = idx;
          return colTask.save();
        }
        return Promise.resolve();
      })
    );
  } else {
    await task.save();
  }

  res.status(200).json({
    success: true,
    data: task
  });
});

// @desc    Delete a task (Admin / Project Manager)
// @route   DELETE /api/tasks/:id
export const deleteTask = asyncHandler(async (req, res) => {
  const task = await findTaskByIdentifier(req.params.id);
  if (!task) {
    res.status(404);
    throw new Error(`Task ${req.params.id} not found`);
  }

  await task.deleteOne();
  res.status(200).json({
    success: true,
    message: `Task ${task.id} deleted successfully`,
    data: { id: task.id }
  });
});

// @desc    Add subtask to task
// @route   POST /api/tasks/:id/subtasks
export const addSubtask = asyncHandler(async (req, res) => {
  const { title } = req.body;
  if (!title || !String(title).trim()) {
    res.status(400);
    throw new Error('Subtask title is required');
  }

  const task = await findTaskByIdentifier(req.params.id);
  if (!task) {
    res.status(404);
    throw new Error(`Task ${req.params.id} not found`);
  }

  const newSubtask = {
    id: `sub-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title: String(title).trim(),
    completed: false
  };

  task.subtasks.push(newSubtask);
  const updatedTask = await task.save();

  res.status(201).json({
    success: true,
    data: updatedTask
  });
});

// @desc    Toggle or update subtask
// @route   PATCH /api/tasks/:id/subtasks/:subtaskId
export const toggleSubtask = asyncHandler(async (req, res) => {
  const task = await findTaskByIdentifier(req.params.id);
  if (!task) {
    res.status(404);
    throw new Error(`Task ${req.params.id} not found`);
  }

  const subtask = task.subtasks.find((s) => s.id === req.params.subtaskId);
  if (!subtask) {
    res.status(404);
    throw new Error(`Subtask ${req.params.subtaskId} not found`);
  }

  if (req.body.completed !== undefined) {
    subtask.completed = Boolean(req.body.completed);
  } else {
    subtask.completed = !subtask.completed;
  }

  if (req.body.title !== undefined && String(req.body.title).trim()) {
    subtask.title = String(req.body.title).trim();
  }

  const updatedTask = await task.save();
  res.status(200).json({
    success: true,
    data: updatedTask
  });
});

// @desc    Delete subtask
// @route   DELETE /api/tasks/:id/subtasks/:subtaskId
export const deleteSubtask = asyncHandler(async (req, res) => {
  const task = await findTaskByIdentifier(req.params.id);
  if (!task) {
    res.status(404);
    throw new Error(`Task ${req.params.id} not found`);
  }

  const initialLen = task.subtasks.length;
  task.subtasks = task.subtasks.filter((s) => s.id !== req.params.subtaskId);

  if (task.subtasks.length === initialLen) {
    res.status(404);
    throw new Error(`Subtask ${req.params.subtaskId} not found`);
  }

  const updatedTask = await task.save();
  res.status(200).json({
    success: true,
    data: updatedTask
  });
});

// @desc    Add comment to task
// @route   POST /api/tasks/:id/comments
export const addComment = asyncHandler(async (req, res) => {
  const { text, author, avatar } = req.body;
  if (!text || !String(text).trim()) {
    res.status(400);
    throw new Error('Comment text is required');
  }

  const task = await findTaskByIdentifier(req.params.id);
  if (!task) {
    res.status(404);
    throw new Error(`Task ${req.params.id} not found`);
  }

  const defaultUser = req.user || (await User.findOne().sort({ createdAt: 1 }).lean());
  const authorName = (author && String(author).trim()) || defaultUser?.name || 'Sarah Connor';
  const parts = authorName.split(/\s+/).filter(Boolean);
  const computedAvatar =
    avatar ||
    (parts.length === 1
      ? parts[0].slice(0, 2).toUpperCase()
      : (parts[0][0] + parts[parts.length - 1][0]).toUpperCase());

  task.comments.push({
    id: `comment-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    author: authorName,
    avatar: computedAvatar,
    text: String(text).trim(),
    createdAt: new Date()
  });

  const updatedTask = await task.save();
  res.status(201).json({
    success: true,
    data: updatedTask
  });
});

// @desc    Reset workspace tasks, projects, and users to default sample data (Admin / Project Manager)
// @route   POST /api/tasks/reset
export const resetBoard = asyncHandler(async (_req, res) => {
  const { tasks, users, projects } = await resetDatabaseToMockData();
  res.status(200).json({
    success: true,
    message: 'Workspace reset to default sample data',
    data: { tasks, users, projects }
  });
});
