import express from 'express';
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory
} from '../controllers/categoryController.js';
import { protect, admin } from '../middleware/authMiddleware.js';
import { validateFields } from '../middleware/validationMiddleware.js';

const router = express.Router();

router
  .route('/')
  .get(getCategories)
  .post(protect, admin, validateFields(['name']), createCategory);

router
  .route('/:id')
  .put(protect, admin, updateCategory)
  .delete(protect, admin, deleteCategory);

export default router;
