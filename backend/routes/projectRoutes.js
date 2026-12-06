import express from 'express';
import {
  getProjects,
  getProjectById,
  createProject,
  updateProject,
  deleteProject
} from '../controllers/projectController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router
  .route('/')
  .get(getProjects)
  .post(authorize('Admin', 'Project Manager'), createProject);

router
  .route('/:id')
  .get(getProjectById)
  .put(authorize('Admin', 'Project Manager'), updateProject)
  .delete(authorize('Admin', 'Project Manager'), deleteProject);

export default router;
