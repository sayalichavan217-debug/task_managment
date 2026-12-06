import assert from 'node:assert/strict';
import test from 'node:test';
import http from 'node:http';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import { createApp } from '../server.js';
import Task from '../models/Task.js';
import User from '../models/User.js';
import Project from '../models/Project.js';
import { seedInitialDataIfEmpty } from '../utils/seedData.js';

dotenv.config();

const TEST_URI =
  process.env.TEST_MONGODB_URI ||
  (process.env.MONGODB_URI
    ? process.env.MONGODB_URI.replace(/\/([^/?]+)(\?|$)/, '/task_management_test$2')
    : 'mongodb://127.0.0.1:27017/task_management_test');

let httpServer;
let baseUrl;

const extractTokenCookie = (res) => {
  const raw = res.headers.get('set-cookie') || '';
  const match = raw.match(/token=([^;]+)/);
  assert.ok(raw.toLowerCase().includes('httponly'), 'JWT cookie must be HttpOnly');
  return match ? `token=${match[1]}` : '';
};

const apiFetch = (path, { method = 'GET', cookie = '', body } = {}) => {
  const headers = {};
  if (cookie) headers.Cookie = cookie;
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  return fetch(`${baseUrl}${path}`, {
    method,
    headers,
    ...(body !== undefined ? { body: JSON.stringify(body) } : {})
  });
};

test.before(async () => {
  await connectDB(TEST_URI);
  await Promise.all([Task.deleteMany({}), User.deleteMany({}), Project.deleteMany({})]);
  await seedInitialDataIfEmpty();

  const app = createApp();
  await new Promise((resolve) => {
    httpServer = http.createServer(app).listen(0, () => {
      const { port } = httpServer.address();
      baseUrl = `http://127.0.0.1:${port}/api`;
      resolve();
    });
  });
});

test.after(async () => {
  if (httpServer) {
    await new Promise((resolve) => httpServer.close(resolve));
  }
  await mongoose.disconnect();
});

test('GET /api/health reports connected MongoDB', async () => {
  const res = await fetch(`${baseUrl}/health`);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.success, true);
  assert.equal(body.database, 'connected');
});

test('Auth: register, login with HttpOnly cookie, getMe, preferences, forgot/reset password, logout', async () => {
  // Unauthenticated access is blocked
  const unauthRes = await apiFetch('/auth/me');
  assert.equal(unauthRes.status, 401);

  // Reject invalid password format on registration
  const badRegRes = await apiFetch('/auth/register', {
    method: 'POST',
    body: {
      name: 'Bad PW',
      email: 'badpw@jira.internal',
      password: 'password123',
      role: 'Tester'
    }
  });
  assert.equal(badRegRes.status, 400);

  // Register a new Tester account (4 letters + 4 numbers)
  const regRes = await apiFetch('/auth/register', {
    method: 'POST',
    body: {
      name: 'Taylor QA',
      email: 'taylor.qa@jira.internal',
      password: 'test1234',
      role: 'Tester'
    }
  });
  assert.equal(regRes.status, 201);
  const regCookie = extractTokenCookie(regRes);
  assert.ok(regCookie);
  const regBody = await regRes.json();
  assert.equal(regBody.data.role, 'Tester');
  assert.equal(regBody.data.password, undefined);

  // Verify /auth/me with HttpOnly cookie
  const meRes = await apiFetch('/auth/me', { cookie: regCookie });
  assert.equal(meRes.status, 200);
  const meBody = await meRes.json();
  assert.equal(meBody.data.email, 'taylor.qa@jira.internal');

  // Update user preferences in MongoDB
  const prefRes = await apiFetch('/auth/preferences', {
    method: 'PATCH',
    cookie: regCookie,
    body: { theme: 'dark', sidebarCollapsed: true }
  });
  assert.equal(prefRes.status, 200);
  const prefBody = await prefRes.json();
  assert.equal(prefBody.data.preferences.theme, 'dark');
  assert.equal(prefBody.data.preferences.sidebarCollapsed, true);

  // Forgot Password -> Reset Password flow
  const forgotRes = await apiFetch('/auth/forgot-password', {
    method: 'POST',
    body: { email: 'taylor.qa@jira.internal' }
  });
  assert.equal(forgotRes.status, 200);
  const forgotBody = await forgotRes.json();
  assert.ok(forgotBody.resetToken);

  const badResetRes = await apiFetch(`/auth/reset-password/${forgotBody.resetToken}`, {
    method: 'POST',
    body: { password: 'invalidlongpassword' }
  });
  assert.equal(badResetRes.status, 400);

  const resetRes = await apiFetch(`/auth/reset-password/${forgotBody.resetToken}`, {
    method: 'POST',
    body: { password: 'updt9999' }
  });
  assert.equal(resetRes.status, 200);
  const resetCookie = extractTokenCookie(resetRes);
  assert.ok(resetCookie);

  // Old password rejected, new password works
  const badLogin = await apiFetch('/auth/login', {
    method: 'POST',
    body: { email: 'taylor.qa@jira.internal', password: 'test1234' }
  });
  assert.equal(badLogin.status, 401);

  const goodLogin = await apiFetch('/auth/login', {
    method: 'POST',
    body: { email: 'taylor.qa@jira.internal', password: 'updt9999' }
  });
  assert.equal(goodLogin.status, 200);

  // Logout clears HttpOnly cookie
  const logoutRes = await apiFetch('/auth/logout', { method: 'POST', cookie: resetCookie });
  assert.equal(logoutRes.status, 200);
  const clearedHeader = logoutRes.headers.get('set-cookie') || '';
  assert.match(clearedHeader, /token=;/);

  // Google Connect endpoint creates/links user and sets HttpOnly cookie
  const gCfgRes = await apiFetch('/auth/google/config');
  assert.equal(gCfgRes.status, 200);
  const gRes = await apiFetch('/auth/google', {
    method: 'POST',
    body: { email: 'google.user@gmail.com', name: 'Google User' }
  });
  assert.equal(gRes.status, 200);
  const gCookie = extractTokenCookie(gRes);
  assert.ok(gCookie);
  const gBody = await gRes.json();
  assert.equal(gBody.data.authProvider, 'google');

  // Social / Passkey providers (passkey, microsoft, apple, slack)
  for (const provider of ['passkey', 'microsoft', 'apple', 'slack']) {
    const sRes = await apiFetch('/auth/social', {
      method: 'POST',
      body: { provider, email: `${provider}.user@example.com` }
    });
    assert.equal(sRes.status, 200);
    extractTokenCookie(sRes);
    const sBody = await sRes.json();
    assert.equal(sBody.data.authProvider, provider);
  }
});

test('RBAC: Admin, Project Manager, Developer, and Tester permissions are enforced', async () => {
  const [adminLogin, pmLogin, devLogin, testerLogin] = await Promise.all([
    apiFetch('/auth/login', { method: 'POST', body: { email: 'sarah.c@jira.internal', password: 'pass1234' } }),
    apiFetch('/auth/login', { method: 'POST', body: { email: 'alex.m@jira.internal', password: 'pass1234' } }),
    apiFetch('/auth/login', { method: 'POST', body: { email: 'david.k@jira.internal', password: 'pass1234' } }),
    apiFetch('/auth/login', { method: 'POST', body: { email: 'elena.b@jira.internal', password: 'pass1234' } })
  ]);

  const adminCookie = extractTokenCookie(adminLogin);
  const pmCookie = extractTokenCookie(pmLogin);
  const devCookie = extractTokenCookie(devLogin);
  const testerCookie = extractTokenCookie(testerLogin);

  // Developer & Tester cannot manage users or projects
  const devCreateUser = await apiFetch('/users', {
    method: 'POST',
    cookie: devCookie,
    body: { name: 'Blocked', email: 'blocked@jira.internal' }
  });
  assert.equal(devCreateUser.status, 403);

  const testerCreateProject = await apiFetch('/projects', {
    method: 'POST',
    cookie: testerCookie,
    body: { name: 'Blocked Project', key: 'BLK' }
  });
  assert.equal(testerCreateProject.status, 403);

  // Project Manager cannot manage users (Admin-only)
  const pmCreateUser = await apiFetch('/users', {
    method: 'POST',
    cookie: pmCookie,
    body: { name: 'PM Blocked', email: 'pmblocked@jira.internal' }
  });
  assert.equal(pmCreateUser.status, 403);

  // Project Manager CAN create a Project
  const pmCreateProj = await apiFetch('/projects', {
    method: 'POST',
    cookie: pmCookie,
    body: { name: 'Backend Services', key: 'API', description: 'Microservices repo' }
  });
  assert.equal(pmCreateProj.status, 201);
  const projBody = await pmCreateProj.json();
  const projectId = projBody.data.id;
  assert.equal(projBody.data.key, 'API');

  // Developer CAN create and move a task in that project
  const devCreateTask = await apiFetch('/tasks', {
    method: 'POST',
    cookie: devCookie,
    body: {
      title: 'Implement rate limiter',
      projectId,
      columnId: 'todo',
      priority: 'high',
      assigneeId: 'USR-103'
    }
  });
  assert.equal(devCreateTask.status, 201);
  const taskBody = await devCreateTask.json();
  const taskId = taskBody.data.id;
  assert.match(taskId, /^API-\d+$/);

  // Tester CAN move task to in_review and comment
  const testerMove = await apiFetch(`/tasks/${taskId}/status`, {
    method: 'PATCH',
    cookie: testerCookie,
    body: { columnId: 'in_review', newIndex: 0 }
  });
  assert.equal(testerMove.status, 200);

  // Developer/Tester CANNOT delete tasks (403)
  const devDeleteTask = await apiFetch(`/tasks/${taskId}`, { method: 'DELETE', cookie: devCookie });
  assert.equal(devDeleteTask.status, 403);

  // Cannot delete project while tasks remain (400)
  const pmDeleteProjBlocked = await apiFetch(`/projects/${projectId}`, {
    method: 'DELETE',
    cookie: pmCookie
  });
  assert.equal(pmDeleteProjBlocked.status, 400);

  // Admin CAN delete task and then delete project
  const adminDeleteTask = await apiFetch(`/tasks/${taskId}`, { method: 'DELETE', cookie: adminCookie });
  assert.equal(adminDeleteTask.status, 200);

  const adminDeleteProj = await apiFetch(`/projects/${projectId}`, { method: 'DELETE', cookie: adminCookie });
  assert.equal(adminDeleteProj.status, 200);
});

test('Tasks CRUD, Kanban status/order, Subtasks, Comments, Users CRUD, and Dashboard Stats', async () => {
  const loginRes = await apiFetch('/auth/login', {
    method: 'POST',
    body: { email: 'sarah.c@jira.internal', password: 'pass1234' }
  });
  const adminCookie = extractTokenCookie(loginRes);

  const [tasksRes, usersRes, projectsRes] = await Promise.all([
    apiFetch('/tasks', { cookie: adminCookie }),
    apiFetch('/users', { cookie: adminCookie }),
    apiFetch('/projects', { cookie: adminCookie })
  ]);

  assert.equal(tasksRes.status, 200);
  assert.equal(usersRes.status, 200);
  assert.equal(projectsRes.status, 200);

  const tasksBody = await tasksRes.json();
  const projectsBody = await projectsRes.json();
  assert.equal(tasksBody.data.length, 4);
  assert.equal(projectsBody.data.length, 2);

  // Create Task in PRJ-101
  const createTaskRes = await apiFetch('/tasks', {
    method: 'POST',
    cookie: adminCookie,
    body: {
      title: 'Integrate Express REST API with MongoDB',
      projectId: 'PRJ-101',
      columnId: 'todo',
      issueType: 'task',
      priority: 'urgent',
      assigneeId: 'USR-101',
      tags: ['Backend', 'MongoDB'],
      storyPoints: 5
    }
  });
  assert.equal(createTaskRes.status, 201);
  const createdTask = (await createTaskRes.json()).data;
  assert.equal(createdTask.id, 'KAN-109');

  // Update Task
  const updateTaskRes = await apiFetch('/tasks/KAN-109', {
    method: 'PUT',
    cookie: adminCookie,
    body: { title: 'Updated Express + MongoDB Integration', assigneeId: 'USR-102' }
  });
  assert.equal(updateTaskRes.status, 200);
  assert.equal((await updateTaskRes.json()).data.assignee, 'Alex Morgan');

  // Move Task on Kanban Board
  const moveRes = await apiFetch('/tasks/KAN-109/status', {
    method: 'PATCH',
    cookie: adminCookie,
    body: { columnId: 'in_progress', newIndex: 0 }
  });
  assert.equal(moveRes.status, 200);
  assert.equal((await moveRes.json()).data.columnId, 'in_progress');

  // Subtasks and Comments
  const subRes = await apiFetch('/tasks/KAN-109/subtasks', {
    method: 'POST',
    cookie: adminCookie,
    body: { title: 'Verify PATCH status endpoint' }
  });
  assert.equal(subRes.status, 201);
  const subId = (await subRes.json()).data.subtasks[0].id;

  const toggleSub = await apiFetch(`/tasks/KAN-109/subtasks/${subId}`, {
    method: 'PATCH',
    cookie: adminCookie
  });
  assert.equal(toggleSub.status, 200);
  assert.equal((await toggleSub.json()).data.subtasks[0].completed, true);

  const commentRes = await apiFetch('/tasks/KAN-109/comments', {
    method: 'POST',
    cookie: adminCookie,
    body: { text: 'Verified via integration test' }
  });
  assert.equal(commentRes.status, 201);
  assert.equal((await commentRes.json()).data.comments[0].author, 'Sarah Connor');

  // Dashboard Stats API
  const dashRes = await apiFetch('/dashboard/stats?projectId=PRJ-101', { cookie: adminCookie });
  assert.equal(dashRes.status, 200);
  const dashBody = await dashRes.json();
  assert.equal(dashBody.data.summary.totalTasks, 5);
  assert.equal(dashBody.data.byStatus.in_progress, 2);
  assert.ok(Array.isArray(dashBody.data.teamWorkload));
  assert.ok(Array.isArray(dashBody.data.projectBreakdown));

  // Delete Task
  const delTaskRes = await apiFetch('/tasks/KAN-109', { method: 'DELETE', cookie: adminCookie });
  assert.equal(delTaskRes.status, 200);

  // User CRUD (Create, Update Role, Delete)
  const createUserRes = await apiFetch('/users', {
    method: 'POST',
    cookie: adminCookie,
    body: { name: 'Jordan Lee', email: 'jordan@jira.internal', role: 'Developer', color: '#0891B2' }
  });
  assert.equal(createUserRes.status, 201);
  const userId = (await createUserRes.json()).data.id;

  const updateUserRes = await apiFetch(`/users/${userId}`, {
    method: 'PUT',
    cookie: adminCookie,
    body: { role: 'Project Manager' }
  });
  assert.equal(updateUserRes.status, 200);
  assert.equal((await updateUserRes.json()).data.role, 'Project Manager');

  // Cannot delete assigned user USR-101
  const delAssigned = await apiFetch('/users/USR-101', { method: 'DELETE', cookie: adminCookie });
  assert.equal(delAssigned.status, 400);

  // Delete unassigned user
  const delNewUser = await apiFetch(`/users/${userId}`, { method: 'DELETE', cookie: adminCookie });
  assert.equal(delNewUser.status, 200);
});
