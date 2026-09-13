import express from 'express';

import { protect } from './middelware.js';

import {
  getMyCart,
  addToCart,
  increaseQuantity,
  decreaseQuantity,
  deleteCartItem,
  deleteCart,
  updateCartItem,
} from './controller.js';

const router = express.Router();

router
  .route('/')
  .get(protect, getMyCart)
  .post(protect, addToCart)
  .delete(protect, deleteCart);

router.route('/items/:productId').patch(protect, updateCartItem);
router.route('/items/increase/:productId').patch(protect, increaseQuantity);
router.route('/items/decrease/:productId').patch(protect, decreaseQuantity);

router.route('/items/delete/:productId').delete(protect, deleteCartItem);

export default router;
