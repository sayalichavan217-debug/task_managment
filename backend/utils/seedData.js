import Task from '../models/Task.js';
import User from '../models/User.js';

export const DEFAULT_USERS = [
  {
    id: 'USR-101',
    name: 'Sarah Connor',
    email: 'sarah.c@jira.internal',
    color: '#7C3AED'
  },
  {
    id: 'USR-102',
    name: 'Alex Morgan',
    email: 'alex.m@jira.internal',
    color: '#2563EB'
  },
  {
    id: 'USR-103',
    name: 'David Kim',
    email: 'david.k@jira.internal',
    color: '#059669'
  },
  {
    id: 'USR-104',
    name: 'Elena Banvari',
    email: 'elena.b@jira.internal',
    color: '#DC2626'
  }
];

export const INITIAL_TASKS = [
  {
    id: 'KAN-101',
    title: 'Implement OAuth2 PKCE token refresh rotation',
    description:
      'Ensure token rotation works seamlessly without forcing users to re-authenticate when the access token expires. Add secure cookie storage and retry middleware.',
    columnId: 'todo',
    status: 'todo',
    issueType: 'story',
    priority: 'high',
    assigneeId: 'USR-101',
    assignee: 'Sarah Connor',
    tags: ['Security', 'Auth', 'Backend'],
    storyPoints: 5,
    dueDate: '2026-10-15',
    order: 0,
    subtasks: [
      { id: 'sub-1', title: 'Add refresh token endpoint handling', completed: true },
      { id: 'sub-2', title: 'Implement sliding session expiration', completed: false },
      { id: 'sub-3', title: 'Write automated unit tests for race conditions', completed: false }
    ],
    comments: [
      {
        id: 'c-1',
        author: 'Sarah Connor',
        avatar: 'SC',
        text: 'Please ensure this matches the compliance requirements for SOC2 type II.',
        createdAt: new Date('2026-10-04T10:30:00.000Z')
      }
    ],
    createdAt: new Date('2026-10-01T09:00:00.000Z'),
    updatedAt: new Date('2026-10-04T10:30:00.000Z')
  },
  {
    id: 'KAN-104',
    title: 'Design interactive drag-and-drop Kanban workflow',
    description:
      'Build native drag-and-drop feedback with drop indicators, smooth card elevation, responsive columns, and real-time state persistence in MongoDB.',
    columnId: 'in_progress',
    status: 'in_progress',
    issueType: 'story',
    priority: 'high',
    assigneeId: 'USR-102',
    assignee: 'Alex Morgan',
    tags: ['Frontend', 'Kanban', 'UX'],
    storyPoints: 8,
    dueDate: '2026-10-09',
    order: 0,
    subtasks: [
      { id: 'sub-9', title: 'Implement HTML5 drag events handlers', completed: true },
      { id: 'sub-10', title: 'Style drag preview ghost and column highlight states', completed: true },
      { id: 'sub-11', title: 'Add audio or confetti celebration upon task completion', completed: true }
    ],
    comments: [
      {
        id: 'c-3',
        author: 'Alex Morgan',
        avatar: 'AM',
        text: 'Native HTML5 drag & drop is buttery smooth and zero external runtime dependencies!',
        createdAt: new Date('2026-10-05T16:00:00.000Z')
      }
    ],
    createdAt: new Date('2026-10-03T10:00:00.000Z'),
    updatedAt: new Date('2026-10-05T16:00:00.000Z')
  },
  {
    id: 'KAN-105',
    title: 'Audit Docker container image for CVE vulnerabilities',
    description:
      'Scan production base images using Trivy and Grype. Upgrade alpine base packages and eliminate root user permissions in Dockerfile.',
    columnId: 'in_review',
    status: 'in_review',
    issueType: 'task',
    priority: 'high',
    assigneeId: 'USR-104',
    assignee: 'Elena Banvari',
    tags: ['DevOps', 'Security', 'Docker'],
    storyPoints: 3,
    dueDate: '2026-10-07',
    order: 0,
    subtasks: [
      { id: 'sub-12', title: 'Run Trivy scan against latest release tag', completed: true },
      { id: 'sub-13', title: 'Update node:22-alpine base image to latest patch', completed: true },
      { id: 'sub-14', title: 'Verify non-root user execution in staging pod', completed: true }
    ],
    comments: [
      {
        id: 'c-4',
        author: 'Elena Banvari',
        avatar: 'EB',
        text: 'All 4 critical CVEs resolved. Ready for final peer sign-off.',
        createdAt: new Date('2026-10-06T09:30:00.000Z')
      }
    ],
    createdAt: new Date('2026-10-03T14:10:00.000Z'),
    updatedAt: new Date('2026-10-06T09:30:00.000Z')
  },
  {
    id: 'KAN-108',
    title: 'Implement Dark Mode design tokens and contrast checks',
    description:
      'Verify all Jira theme colors meet WCAG AA contrast ratio of 4.5:1. Provide seamless theme switching with zero flash of unstyled content.',
    columnId: 'done',
    status: 'done',
    issueType: 'story',
    priority: 'medium',
    assigneeId: 'USR-103',
    assignee: 'David Kim',
    tags: ['UI/UX', 'Accessibility', 'Theme'],
    storyPoints: 3,
    dueDate: '2026-10-06',
    order: 0,
    subtasks: [
      { id: 'sub-19', title: 'Define CSS variables for slate and surface hues', completed: true },
      { id: 'sub-20', title: 'Contrast check all text and badge combinations', completed: true }
    ],
    comments: [],
    createdAt: new Date('2026-10-01T12:00:00.000Z'),
    updatedAt: new Date('2026-10-06T12:30:00.000Z')
  }
];

/**
 * Seeds default team members and initial sample tasks only when the database
 * has no users and no tasks (first-time initialization).
 */
export const seedInitialDataIfEmpty = async () => {
  const userCount = await User.countDocuments();
  const taskCount = await Task.countDocuments();

  if (userCount === 0 && taskCount === 0) {
    await User.insertMany(DEFAULT_USERS);
    await Task.insertMany(INITIAL_TASKS);
    console.log('Seeded initial default users and sample tasks into MongoDB.');
  } else if (userCount === 0) {
    await User.insertMany(DEFAULT_USERS);
    console.log('Seeded initial default users into MongoDB.');
  }
};

/**
 * Resets both tasks and users collections back to default sample data.
 */
export const resetDatabaseToMockData = async () => {
  await Task.deleteMany({});
  await User.deleteMany({});
  const users = await User.insertMany(DEFAULT_USERS);
  const tasks = await Task.insertMany(INITIAL_TASKS);
  return { users, tasks };
};
