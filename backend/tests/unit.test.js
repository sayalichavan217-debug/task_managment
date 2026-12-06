import assert from 'node:assert/strict';
import test from 'node:test';
import http from 'node:http';
import Task from '../models/Task.js';
import User from '../models/User.js';
import Project from '../models/Project.js';
import { createApp } from '../server.js';
import { isValidPasswordFormat } from '../utils/tokenCookie.js';

let httpServer;
let baseUrl;

test.before(async () => {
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
});

test('Task Mongoose schema validates required fields, enums, projectId, and syncs status/columnId', async () => {
  const validTask = new Task({
    id: 'KAN-200',
    title: 'Validate Mongoose Task Schema',
    columnId: 'in_review',
    priority: 'high',
    issueType: 'bug',
    dueDate: '2026-12-30'
  });

  await validTask.validate();
  assert.equal(validTask.status, 'in_review');
  assert.equal(validTask.projectId, 'PRJ-101');

  const invalidTask = new Task({ id: 'KAN-201', columnId: 'invalid_col' });
  await assert.rejects(() => invalidTask.validate(), /Task title is required|Status\/columnId/);
});

test('User Mongoose schema validates name, email, role enum, and reset token generation', async () => {
  const validUser = new User({
    id: 'USR-200',
    name: 'Test Member',
    email: 'Test@Example.COM',
    role: 'Project Manager'
  });
  await validUser.validate();
  assert.equal(validUser.email, 'test@example.com');
  assert.equal(validUser.role, 'Project Manager');

  const resetToken = validUser.getResetPasswordToken();
  assert.ok(resetToken);
  assert.ok(validUser.resetPasswordToken);
  assert.ok(validUser.resetPasswordExpire > new Date());

  const invalidUser = new User({ id: 'USR-201', role: 'SuperHero' });
  await assert.rejects(() => invalidUser.validate(), /Member name is required|Member email is required|Role must be one of/);
});

test('Project Mongoose schema validates required fields and uppercases key', async () => {
  const validProject = new Project({
    id: 'PRJ-200',
    key: 'mob',
    name: 'Mobile App'
  });
  await validProject.validate();
  assert.equal(validProject.key, 'MOB');
  assert.equal(validProject.status, 'active');

  const invalidProject = new Project({ id: 'PRJ-201' });
  await assert.rejects(() => invalidProject.validate(), /Project key is required|Project name is required/);
});

test('Express app returns 503 on /api/health when DB is disconnected and 404 for unknown routes', async () => {
  const healthRes = await fetch(`${baseUrl}/health`);
  assert.equal(healthRes.status, 503);
  const healthBody = await healthRes.json();
  assert.equal(healthBody.database, 'disconnected');

  const notFoundRes = await fetch(`${baseUrl}/nonexistent-route`);
  assert.equal(notFoundRes.status, 404);
  const notFoundBody = await notFoundRes.json();
  assert.equal(notFoundBody.success, false);
  assert.match(notFoundBody.message, /Route not found/);
});

test('Password validator requires exactly 4 letters and 4 numbers', () => {
  assert.equal(isValidPasswordFormat('pass1234'), true);
  assert.equal(isValidPasswordFormat('AbCd5678'), true);
  assert.equal(isValidPasswordFormat('a1b2c3d4'), true);

  assert.equal(isValidPasswordFormat('password123'), false);
  assert.equal(isValidPasswordFormat('pass123'), false);
  assert.equal(isValidPasswordFormat('pass12345'), false);
  assert.equal(isValidPasswordFormat('12345678'), false);
  assert.equal(isValidPasswordFormat('abcdefgh'), false);
  assert.equal(isValidPasswordFormat('pas@1234'), false);
});

test('Protected endpoints reject unauthenticated requests with 401', async () => {
  for (const path of ['/auth/me', '/tasks', '/projects', '/users', '/dashboard/stats']) {
    const res = await fetch(`${baseUrl}${path}`);
    assert.equal(res.status, 401, `Expected 401 for ${path}`);
    const body = await res.json();
    assert.equal(body.success, false);
  }
});
