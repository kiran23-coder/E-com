import express from 'express';
import {
  createOrder,
  getMyOrders,
  getOrderById,
  cancelOrder,
  payOrder
} from '../controllers/orderController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateFields } from '../middleware/validationMiddleware.js';

const router = express.Router();

router.use(protect);

router.route('/').post(validateFields(['orderItems', 'shippingAddress', 'paymentMethod', 'itemsPrice', 'totalPrice']), createOrder);
router.route('/my-orders').get(getMyOrders);
router.route('/:id').get(getOrderById);
router.route('/:id/cancel').put(cancelOrder);
router.route('/:id/pay').put(payOrder);

export default router;
