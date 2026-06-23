import express from 'express';
import {
  getDashboardSummary,
  getSalesAnalytics,
  getUsers,
  updateUser,
  deleteUser,
  getOrders,
  updateOrderStatus
} from '../controllers/adminController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect, admin);

router.get('/dashboard-summary', getDashboardSummary);
router.get('/sales-analytics', getSalesAnalytics);

router.route('/users').get(getUsers);
router
  .route('/users/:id')
  .put(updateUser)
  .delete(deleteUser);

router.route('/orders').get(getOrders);
router.route('/orders/:id/status').put(updateOrderStatus);

export default router;
