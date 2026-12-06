import express from 'express';
import {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  updateTaskStatus,
  deleteTask,
  addSubtask,
  toggleSubtask,
  deleteSubtask,
  addComment,
  resetBoard
} from '../controllers/taskController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.post('/reset', authorize('Admin', 'Project Manager'), resetBoard);

router.route('/').get(getTasks).post(createTask);

router
  .route('/:id')
  .get(getTaskById)
  .put(updateTask)
  .delete(authorize('Admin', 'Project Manager'), deleteTask);

router.patch('/:id/status', updateTaskStatus);

router.post('/:id/subtasks', addSubtask);
router.patch('/:id/subtasks/:subtaskId', toggleSubtask);
router.delete('/:id/subtasks/:subtaskId', deleteSubtask);

router.post('/:id/comments', addComment);

export default router;
