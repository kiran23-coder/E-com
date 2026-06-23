import express from 'express';
import {
  validateCoupon,
  getCoupons,
  createCoupon,
  deleteCoupon
} from '../controllers/couponController.js';
import { protect, admin } from '../middleware/authMiddleware.js';
import { validateFields } from '../middleware/validationMiddleware.js';

const router = express.Router();

router.post('/validate', protect, validateFields(['code', 'cartTotal']), validateCoupon);

router
  .route('/')
  .get(protect, admin, getCoupons)
  .post(protect, admin, validateFields(['code', 'discountType', 'discountAmount', 'expirationDate']), createCoupon);

router.delete('/:id', protect, admin, deleteCoupon);

export default router;
