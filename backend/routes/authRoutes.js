import express from 'express';
import {
  registerUser,
  loginUser,
  verifyEmail,
  forgotPassword,
  resetPassword,
  getUserProfile,
  updateUserProfile,
  addAddress,
  updateAddress,
  deleteAddress
} from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validateFields } from '../middleware/validationMiddleware.js';

const router = express.Router();

router.post('/register', validateFields(['name', 'email', 'password']), registerUser);
router.post('/login', validateFields(['email', 'password']), loginUser);
router.get('/verify-email/:token', verifyEmail);
router.post('/forgot-password', validateFields(['email']), forgotPassword);
router.put('/reset-password/:token', validateFields(['password']), resetPassword);

router
  .route('/profile')
  .get(protect, getUserProfile)
  .put(protect, updateUserProfile);

router.route('/addresses').post(protect, validateFields(['street', 'city', 'state', 'postalCode', 'country']), addAddress);
router
  .route('/addresses/:addressId')
  .put(protect, updateAddress)
  .delete(protect, deleteAddress);

export default router;
