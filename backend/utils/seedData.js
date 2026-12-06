import bcrypt from 'bcryptjs';
import Task from '../models/Task.js';
import User from '../models/User.js';
import Project from '../models/Project.js';

const DEFAULT_DEMO_PASSWORD = 'password123';

export const DEFAULT_PROJECTS = [
  {
    id: 'PRJ-101',
    key: 'KAN',
    name: 'Platform Engineering',
    description: 'Core Jira Agile platform features, authentication, security, and Kanban workflow.',
    status: 'active',
    ownerId: 'USR-101',
    ownerName: 'Sarah Connor',
    members: ['USR-101', 'USR-102', 'USR-103', 'USR-104'],
    color: '#0052cc',
    dueDate: '2026-12-31'
  },
  {
    id: 'PRJ-102',
    key: 'QA',
    name: 'Release & QA Automation',
    description: 'Automated regression suites, performance benchmarks, and security audit pipelines.',
    status: 'active',
    ownerId: 'USR-102',
    ownerName: 'Alex Morgan',
    members: ['USR-102', 'USR-103', 'USR-104'],
    color: '#7C3AED',
    dueDate: '2026-12-15'
  }
];

export const DEFAULT_USERS = [
  {
    id: 'USR-101',
    name: 'Sarah Connor',
    email: 'sarah.c@jira.internal',
    role: 'Admin',
    color: '#7C3AED'
  },
  {
    id: 'USR-102',
    name: 'Alex Morgan',
    email: 'alex.m@jira.internal',
    role: 'Project Manager',
    color: '#2563EB'
  },
  {
    id: 'USR-103',
    name: 'David Kim',
    email: 'david.k@jira.internal',
    role: 'Developer',
    color: '#059669'
  },
  {
    id: 'USR-104',
    name: 'Elena Banvari',
    email: 'elena.b@jira.internal',
    role: 'Tester',
    color: '#DC2626'
  }
];

export const INITIAL_TASKS = [
  {
    id: 'KAN-101',
    projectId: 'PRJ-101',
    title: 'Implement OAuth2 PKCE token refresh rotation',
    description:
      'Ensure token rotation works seamlessly without forcing users to re-authenticate when the access token expires. Add secure cookie storage and retry middleware.',
    columnId: 'todo',
    status: 'todo',
    issueType: 'story',
    priority: 'high',
    assigneeId: 'USR-101',
    assignee: 'Sarah Connor',
    reporterId: 'USR-101',
    reporter: 'Sarah Connor',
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
    projectId: 'PRJ-101',
    title: 'Design interactive drag-and-drop Kanban workflow',
    description:
      'Build native drag-and-drop feedback with drop indicators, smooth card elevation, responsive columns, and real-time state persistence in MongoDB.',
    columnId: 'in_progress',
    status: 'in_progress',
    issueType: 'story',
    priority: 'high',
    assigneeId: 'USR-102',
    assignee: 'Alex Morgan',
    reporterId: 'USR-101',
    reporter: 'Sarah Connor',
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
    projectId: 'PRJ-101',
    title: 'Audit Docker container image for CVE vulnerabilities',
    description:
      'Scan production base images using Trivy and Grype. Upgrade alpine base packages and eliminate root user permissions in Dockerfile.',
    columnId: 'in_review',
    status: 'in_review',
    issueType: 'task',
    priority: 'high',
    assigneeId: 'USR-104',
    assignee: 'Elena Banvari',
    reporterId: 'USR-102',
    reporter: 'Alex Morgan',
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
    projectId: 'PRJ-101',
    title: 'Implement Dark Mode design tokens and contrast checks',
    description:
      'Verify all Jira theme colors meet WCAG AA contrast ratio of 4.5:1. Provide seamless theme switching with zero flash of unstyled content.',
    columnId: 'done',
    status: 'done',
    issueType: 'story',
    priority: 'medium',
    assigneeId: 'USR-103',
    assignee: 'David Kim',
    reporterId: 'USR-101',
    reporter: 'Sarah Connor',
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

const buildSeededUsersWithHashedPasswords = async () => {
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(DEFAULT_DEMO_PASSWORD, salt);
  return DEFAULT_USERS.map((u) => ({
    ...u,
    password: hashedPassword
  }));
};

/**
 * Seeds default projects, team members (with hashed passwords and roles),
 * and initial sample tasks when collections are empty, and safely backfills
 * legacy records created prior to auth/project support.
 */
export const seedInitialDataIfEmpty = async () => {
  const [projectCount, userCount, taskCount] = await Promise.all([
    Project.countDocuments(),
    User.countDocuments(),
    Task.countDocuments()
  ]);

  if (projectCount === 0) {
    await Project.insertMany(DEFAULT_PROJECTS);
    console.log('Seeded initial default projects into MongoDB.');
  }

  if (userCount === 0 && taskCount === 0) {
    const usersWithPasswords = await buildSeededUsersWithHashedPasswords();
    await User.insertMany(usersWithPasswords);
    await Task.insertMany(INITIAL_TASKS);
    console.log('Seeded initial default users and sample tasks into MongoDB.');
    return;
  }

  if (userCount === 0) {
    const usersWithPasswords = await buildSeededUsersWithHashedPasswords();
    await User.insertMany(usersWithPasswords);
    console.log('Seeded initial default users into MongoDB.');
  } else {
    // Backfill legacy users missing password or role in raw MongoDB documents
    const rawLegacyUsers = await User.collection
      .find({
        $or: [{ password: { $exists: false } }, { password: null }, { role: { $exists: false } }]
      })
      .toArray();

    if (rawLegacyUsers.length > 0) {
      const roleById = new Map(DEFAULT_USERS.map((u) => [u.id, u.role]));
      const salt = await bcrypt.genSalt(10);
      const hashedDefaultPassword = await bcrypt.hash(DEFAULT_DEMO_PASSWORD, salt);

      for (const rawUser of rawLegacyUsers) {
        const updates = {};
        if (!rawUser.password) updates.password = hashedDefaultPassword;
        if (!rawUser.role) updates.role = roleById.get(rawUser.id) || 'Developer';

        if (Object.keys(updates).length > 0) {
          await User.collection.updateOne({ _id: rawUser._id }, { $set: updates });
        }
      }
      console.log(`Backfilled credentials/roles for ${rawLegacyUsers.length} existing user(s).`);
    }
  }

  // Backfill legacy tasks missing projectId
  await Task.updateMany(
    { $or: [{ projectId: { $exists: false } }, { projectId: '' }] },
    { $set: { projectId: 'PRJ-101' } }
  );
};

/**
 * Resets projects, tasks, and users collections back to default sample data.
 */
export const resetDatabaseToMockData = async () => {
  await Promise.all([Task.deleteMany({}), User.deleteMany({}), Project.deleteMany({})]);

  const usersWithPasswords = await buildSeededUsersWithHashedPasswords();
  const [projects, insertedUsers, tasks] = await Promise.all([
    Project.insertMany(DEFAULT_PROJECTS),
    User.insertMany(usersWithPasswords),
    Task.insertMany(INITIAL_TASKS)
  ]);

  const safeUsers = insertedUsers.map((u) => {
    const obj = u.toObject();
    delete obj.password;
    return obj;
  });

  return { projects, users: safeUsers, tasks };
};
