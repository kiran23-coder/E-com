import express from 'express';
import {
  addReview,
  updateReview,
  deleteReview,
  getProductReviews
} from '../controllers/reviewController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateFields } from '../middleware/validationMiddleware.js';

const router = express.Router();

router.get('/product/:productId', getProductReviews);

router.post('/', protect, validateFields(['productId', 'rating', 'comment']), addReview);
router
  .route('/:id')
  .put(protect, updateReview)
  .delete(protect, deleteReview);

export default router;
