import express from 'express';
import {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart
} from '../controllers/cartController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateFields } from '../middleware/validationMiddleware.js';

const router = express.Router();

router.use(protect);

router
  .route('/')
  .get(getCart)
  .post(validateFields(['productId', 'quantity']), addToCart)
  .put(validateFields(['productId', 'quantity']), updateCartItem);

router.delete('/:productId', removeFromCart);

export default router;
