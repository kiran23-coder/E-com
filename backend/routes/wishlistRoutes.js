import express from 'express';
import {
  getWishlist,
  addToWishlist,
  removeFromWishlist
} from '../controllers/wishlistController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateFields } from '../middleware/validationMiddleware.js';

const router = express.Router();

router.use(protect);

router
  .route('/')
  .get(getWishlist)
  .post(validateFields(['productId']), addToWishlist);

router.delete('/:productId', removeFromWishlist);

export default router;
