import assert from 'node:assert/strict';
import test from 'node:test';
import http from 'node:http';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import { createApp } from '../server.js';
import Task from '../models/Task.js';
import User from '../models/User.js';
import { seedInitialDataIfEmpty } from '../utils/seedData.js';

dotenv.config();

const TEST_URI =
  process.env.TEST_MONGODB_URI ||
  (process.env.MONGODB_URI
    ? process.env.MONGODB_URI.replace(/\/([^/?]+)(\?|$)/, '/task_management_test$2')
    : 'mongodb://127.0.0.1:27017/task_management_test');

let httpServer;
let baseUrl;

test.before(async () => {
  await connectDB(TEST_URI);
  await Task.deleteMany({});
  await User.deleteMany({});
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

test('GET /api/tasks and GET /api/users return seeded initial data', async () => {
  const [tasksRes, usersRes] = await Promise.all([
    fetch(`${baseUrl}/tasks`),
    fetch(`${baseUrl}/users`)
  ]);
  assert.equal(tasksRes.status, 200);
  assert.equal(usersRes.status, 200);

  const tasksBody = await tasksRes.json();
  const usersBody = await usersRes.json();
  assert.equal(tasksBody.data.length, 4);
  assert.equal(usersBody.data.length, 4);
});

test('POST /api/tasks creates a new task in MongoDB with generated KAN-key', async () => {
  const res = await fetch(`${baseUrl}/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title: 'Integrate Express REST API with MongoDB',
      description: 'Persist all Kanban tasks via Mongoose',
      columnId: 'todo',
      issueType: 'task',
      priority: 'urgent',
      assigneeId: 'USR-101',
      tags: ['Backend', 'MongoDB'],
      storyPoints: 5,
      dueDate: '2026-12-20'
    })
  });

  assert.equal(res.status, 201);
  const body = await res.json();
  assert.equal(body.success, true);
  assert.equal(body.data.id, 'KAN-109');
  assert.equal(body.data.title, 'Integrate Express REST API with MongoDB');
  assert.equal(body.data.assignee, 'Sarah Connor');
  assert.equal(body.data.columnId, 'todo');
  assert.equal(body.data.status, 'todo');
  assert.ok(body.data.createdAt);
});

test('POST /api/tasks rejects missing title with 400 validation error', async () => {
  const res = await fetch(`${baseUrl}/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ description: 'Missing title' })
  });
  assert.equal(res.status, 400);
  const body = await res.json();
  assert.equal(body.success, false);
});

test('PUT /api/tasks/:id updates task details and persists in MongoDB', async () => {
  const updateRes = await fetch(`${baseUrl}/tasks/KAN-109`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      title: 'Updated Express + MongoDB Integration',
      priority: 'high',
      assigneeId: 'USR-102'
    })
  });

  assert.equal(updateRes.status, 200);
  const updateBody = await updateRes.json();
  assert.equal(updateBody.data.title, 'Updated Express + MongoDB Integration');
  assert.equal(updateBody.data.priority, 'high');
  assert.equal(updateBody.data.assigneeId, 'USR-102');
  assert.equal(updateBody.data.assignee, 'Alex Morgan');

  const getRes = await fetch(`${baseUrl}/tasks/KAN-109`);
  const getBody = await getRes.json();
  assert.equal(getBody.data.title, 'Updated Express + MongoDB Integration');
});

test('PATCH /api/tasks/:id/status updates task column/status for Drag and Drop persistence', async () => {
  const patchRes = await fetch(`${baseUrl}/tasks/KAN-109/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ columnId: 'in_progress', newIndex: 0 })
  });

  assert.equal(patchRes.status, 200);
  const patchBody = await patchRes.json();
  assert.equal(patchBody.data.columnId, 'in_progress');
  assert.equal(patchBody.data.status, 'in_progress');

  const getRes = await fetch(`${baseUrl}/tasks/KAN-109`);
  const getBody = await getRes.json();
  assert.equal(getBody.data.columnId, 'in_progress');
  assert.equal(getBody.data.status, 'in_progress');
});

test('Subtasks and Comments endpoints persist nested updates in MongoDB', async () => {
  const addSubRes = await fetch(`${baseUrl}/tasks/KAN-109/subtasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: 'Verify PATCH status endpoint' })
  });
  assert.equal(addSubRes.status, 201);
  const addSubBody = await addSubRes.json();
  assert.equal(addSubBody.data.subtasks.length, 1);
  const subId = addSubBody.data.subtasks[0].id;

  const toggleSubRes = await fetch(`${baseUrl}/tasks/KAN-109/subtasks/${subId}`, {
    method: 'PATCH'
  });
  assert.equal(toggleSubRes.status, 200);
  const toggleSubBody = await toggleSubRes.json();
  assert.equal(toggleSubBody.data.subtasks[0].completed, true);

  const commentRes = await fetch(`${baseUrl}/tasks/KAN-109/comments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: 'Verified via integration test', author: 'Sarah Connor' })
  });
  assert.equal(commentRes.status, 201);
  const commentBody = await commentRes.json();
  assert.equal(commentBody.data.comments.length, 1);
  assert.equal(commentBody.data.comments[0].avatar, 'SC');

  const delSubRes = await fetch(`${baseUrl}/tasks/KAN-109/subtasks/${subId}`, {
    method: 'DELETE'
  });
  assert.equal(delSubRes.status, 200);
  const delSubBody = await delSubRes.json();
  assert.equal(delSubBody.data.subtasks.length, 0);
});

test('DELETE /api/tasks/:id removes task from MongoDB', async () => {
  const delRes = await fetch(`${baseUrl}/tasks/KAN-109`, {
    method: 'DELETE'
  });
  assert.equal(delRes.status, 200);

  const getRes = await fetch(`${baseUrl}/tasks/KAN-109`);
  assert.equal(getRes.status, 404);
});

test('Users CRUD enforces task-assignment check before deletion', async () => {
  const createRes = await fetch(`${baseUrl}/users`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Jordan Lee', email: 'jordan@jira.internal', color: '#0891B2' })
  });
  assert.equal(createRes.status, 201);
  const createBody = await createRes.json();
  const userId = createBody.data.id;

  const delAssignedRes = await fetch(`${baseUrl}/users/USR-101`, { method: 'DELETE' });
  assert.equal(delAssignedRes.status, 400);

  const delNewRes = await fetch(`${baseUrl}/users/${userId}`, { method: 'DELETE' });
  assert.equal(delNewRes.status, 200);
});
