import assert from 'node:assert/strict';
import test from 'node:test';
import http from 'node:http';
import Task from '../models/Task.js';
import User from '../models/User.js';
import { createApp } from '../server.js';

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

test('Task Mongoose schema validates required fields, enums, and syncs status/columnId', async () => {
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

  const invalidTask = new Task({ id: 'KAN-201', columnId: 'invalid_col' });
  await assert.rejects(() => invalidTask.validate(), /Task title is required|Status\/columnId/);
});

test('User Mongoose schema validates required name and email', async () => {
  const validUser = new User({
    id: 'USR-200',
    name: 'Test Member',
    email: 'Test@Example.COM'
  });
  await validUser.validate();
  assert.equal(validUser.email, 'test@example.com');

  const invalidUser = new User({ id: 'USR-201' });
  await assert.rejects(() => invalidUser.validate(), /Member name is required|Member email is required/);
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

test('Express validation returns 400 when creating task without title', async () => {
  const res = await fetch(`${baseUrl}/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ description: 'No title provided' })
  });
  assert.equal(res.status, 400);
  const body = await res.json();
  assert.equal(body.success, false);
  assert.match(body.message, /title is required/i);
});
