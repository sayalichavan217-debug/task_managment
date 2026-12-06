import Task from '../models/Task.js';
import Project from '../models/Project.js';
import User from '../models/User.js';
import { asyncHandler } from '../middleware/errorHandler.js';

// @desc    Get aggregated dashboard & sprint analytics metrics
// @route   GET /api/dashboard  &  GET /api/dashboard/stats
export const getDashboardStats = asyncHandler(async (req, res) => {
  const { projectId } = req.query;
  const taskMatch = {};
  if (projectId && projectId !== 'all') {
    taskMatch.projectId = projectId;
  }

  const [tasks, users, projects] = await Promise.all([
    Task.find(taskMatch).lean(),
    User.find().sort({ createdAt: 1 }).lean(),
    Project.find().sort({ createdAt: 1 }).lean()
  ]);

  const totalTasks = tasks.length;
  const byStatus = {
    todo: 0,
    in_progress: 0,
    in_review: 0,
    done: 0
  };
  const byPriority = {
    urgent: 0,
    high: 0,
    medium: 0,
    low: 0
  };
  const byIssueType = {
    story: 0,
    task: 0,
    bug: 0
  };

  let totalStoryPoints = 0;
  let completedStoryPoints = 0;
  let unresolvedBugs = 0;
  let overdueTasks = 0;
  const todayIso = new Date().toISOString().slice(0, 10);

  for (const task of tasks) {
    const col = task.columnId || task.status || 'todo';
    if (byStatus[col] !== undefined) byStatus[col] += 1;

    const prio = task.priority || 'medium';
    if (byPriority[prio] !== undefined) byPriority[prio] += 1;

    const type = task.issueType || 'task';
    if (byIssueType[type] !== undefined) byIssueType[type] += 1;

    const pts = Number(task.storyPoints) || 0;
    totalStoryPoints += pts;
    if (col === 'done') {
      completedStoryPoints += pts;
    }

    if (type === 'bug' && col !== 'done') {
      unresolvedBugs += 1;
    }

    if (task.dueDate && col !== 'done' && task.dueDate < todayIso) {
      overdueTasks += 1;
    }
  }

  const completedTasks = byStatus.done;
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const teamWorkload = users.map((member) => {
    const memberTasks = tasks.filter(
      (t) =>
        t.assigneeId === member.id ||
        t.assignee === member.id ||
        t.assignee === member.name
    );
    const doneCount = memberTasks.filter((t) => (t.columnId || t.status) === 'done').length;
    const assignedPoints = memberTasks.reduce((sum, t) => sum + (Number(t.storyPoints) || 0), 0);

    return {
      id: member.id,
      name: member.name,
      email: member.email,
      role: member.role || 'Developer',
      color: member.color || '#3B82F6',
      totalAssigned: memberTasks.length,
      completedCount: doneCount,
      completionRate: memberTasks.length > 0 ? Math.round((doneCount / memberTasks.length) * 100) : 0,
      storyPoints: assignedPoints
    };
  });

  const allTasksForProjects = projectId && projectId !== 'all' ? await Task.find().lean() : tasks;
  const projectBreakdown = projects.map((proj) => {
    const projTasks = allTasksForProjects.filter((t) => t.projectId === proj.id);
    const projDone = projTasks.filter((t) => (t.columnId || t.status) === 'done').length;
    return {
      id: proj.id,
      key: proj.key,
      name: proj.name,
      status: proj.status,
      color: proj.color,
      totalTasks: projTasks.length,
      completedTasks: projDone,
      completionRate: projTasks.length > 0 ? Math.round((projDone / projTasks.length) * 100) : 0
    };
  });

  res.status(200).json({
    success: true,
    data: {
      summary: {
        totalTasks,
        completedTasks,
        inProgressTasks: byStatus.in_progress,
        inReviewTasks: byStatus.in_review,
        todoTasks: byStatus.todo,
        completionRate,
        totalStoryPoints,
        completedStoryPoints,
        totalBugs: byIssueType.bug,
        unresolvedBugs,
        overdueTasks,
        totalProjects: projects.length,
        activeProjects: projects.filter((p) => p.status === 'active').length,
        totalUsers: users.length
      },
      byStatus,
      byPriority,
      byIssueType,
      teamWorkload,
      projectBreakdown
    }
  });
});
