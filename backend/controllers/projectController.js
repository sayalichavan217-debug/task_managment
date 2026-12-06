import mongoose from 'mongoose';
import Project, { VALID_PROJECT_STATUSES } from '../models/Project.js';
import Task from '../models/Task.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { generateNextSequentialId } from '../utils/tokenCookie.js';

const findProjectByIdentifier = async (identifier) => {
  if (mongoose.Types.ObjectId.isValid(identifier) && /^[a-f\d]{24}$/i.test(identifier)) {
    return Project.findOne({ $or: [{ id: identifier }, { _id: identifier }] });
  }
  return Project.findOne({ id: identifier });
};

const attachTaskStatsToProjects = async (projects) => {
  const counts = await Task.aggregate([
    {
      $group: {
        _id: '$projectId',
        totalTasks: { $sum: 1 },
        completedTasks: {
          $sum: { $cond: [{ $eq: ['$columnId', 'done'] }, 1, 0] }
        }
      }
    }
  ]);

  const countMap = new Map(counts.map((c) => [c._id, c]));
  return projects.map((project) => {
    const obj = typeof project.toObject === 'function' ? project.toObject() : project;
    const stats = countMap.get(obj.id) || { totalTasks: 0, completedTasks: 0 };
    return {
      ...obj,
      totalTasks: stats.totalTasks,
      completedTasks: stats.completedTasks
    };
  });
};

// @desc    Get all projects with task counts
// @route   GET /api/projects
export const getProjects = asyncHandler(async (_req, res) => {
  const projects = await Project.find().sort({ createdAt: 1 });
  const enriched = await attachTaskStatsToProjects(projects);

  res.status(200).json({
    success: true,
    count: enriched.length,
    data: enriched
  });
});

// @desc    Get single project by ID
// @route   GET /api/projects/:id
export const getProjectById = asyncHandler(async (req, res) => {
  const project = await findProjectByIdentifier(req.params.id);
  if (!project) {
    res.status(404);
    throw new Error(`Project ${req.params.id} not found`);
  }

  const [enriched] = await attachTaskStatsToProjects([project]);
  res.status(200).json({
    success: true,
    data: enriched
  });
});

// @desc    Create a new project (Admin / Project Manager)
// @route   POST /api/projects
export const createProject = asyncHandler(async (req, res) => {
  const { name, key, description = '', status = 'active', color = '#0052cc', dueDate = '', members = [] } = req.body;

  if (!name || !String(name).trim() || !key || !String(key).trim()) {
    res.status(400);
    throw new Error('Project name and key are required');
  }

  const normalizedKey = String(key)
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 10);

  if (!normalizedKey) {
    res.status(400);
    throw new Error('Project key must contain alphanumeric characters');
  }

  if (status && !VALID_PROJECT_STATUSES.includes(status)) {
    res.status(400);
    throw new Error(`Status must be one of: ${VALID_PROJECT_STATUSES.join(', ')}`);
  }

  const existingKey = await Project.findOne({ key: normalizedKey });
  if (existingKey) {
    res.status(409);
    throw new Error(`Project key '${normalizedKey}' is already in use`);
  }

  const nextId = await generateNextSequentialId(Project, 'PRJ', 100);
  const project = await Project.create({
    id: nextId,
    key: normalizedKey,
    name: String(name).trim(),
    description: String(description || '').trim(),
    status,
    color: color || '#0052cc',
    dueDate: dueDate || '',
    ownerId: req.user?.id || '',
    ownerName: req.user?.name || '',
    members: Array.isArray(members) ? members : []
  });

  const [enriched] = await attachTaskStatsToProjects([project]);
  res.status(201).json({
    success: true,
    data: enriched
  });
});

// @desc    Update an existing project (Admin / Project Manager)
// @route   PUT /api/projects/:id
export const updateProject = asyncHandler(async (req, res) => {
  const project = await findProjectByIdentifier(req.params.id);
  if (!project) {
    res.status(404);
    throw new Error(`Project ${req.params.id} not found`);
  }

  const { name, key, description, status, color, dueDate, members } = req.body;

  if (name !== undefined) {
    if (!String(name).trim()) {
      res.status(400);
      throw new Error('Project name cannot be empty');
    }
    project.name = String(name).trim();
  }

  if (key !== undefined) {
    const normalizedKey = String(key)
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '')
      .slice(0, 10);
    if (!normalizedKey) {
      res.status(400);
      throw new Error('Project key must contain alphanumeric characters');
    }
    const existingKey = await Project.findOne({ key: normalizedKey, id: { $ne: project.id } });
    if (existingKey) {
      res.status(409);
      throw new Error(`Project key '${normalizedKey}' is already in use`);
    }
    project.key = normalizedKey;
  }

  if (description !== undefined) project.description = String(description).trim();
  if (status !== undefined) project.status = status;
  if (color !== undefined) project.color = color;
  if (dueDate !== undefined) project.dueDate = dueDate || '';
  if (Array.isArray(members)) project.members = members;

  const updated = await project.save();
  const [enriched] = await attachTaskStatsToProjects([updated]);

  res.status(200).json({
    success: true,
    data: enriched
  });
});

// @desc    Delete a project (Admin / Project Manager)
// @route   DELETE /api/projects/:id
export const deleteProject = asyncHandler(async (req, res) => {
  const project = await findProjectByIdentifier(req.params.id);
  if (!project) {
    res.status(404);
    throw new Error(`Project ${req.params.id} not found`);
  }

  const taskCount = await Task.countDocuments({ projectId: project.id });
  if (taskCount > 0) {
    res.status(400);
    throw new Error(
      `Project '${project.name}' still has ${taskCount} task(s). Reassign or delete them before deleting this project.`
    );
  }

  await project.deleteOne();
  res.status(200).json({
    success: true,
    message: `Project ${project.name} deleted successfully`,
    data: { id: project.id }
  });
});
