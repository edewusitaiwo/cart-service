import express from 'express';
import mongoose from 'mongoose';

const cartItemShema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      required: [true, 'Product ID is required'],
    },

    name: {
      type: String,
      required: [true, 'Product name is required'],
    },
    image: {
      type: String,
      required: [true, 'Product image is required'],
    },
    price: {
      type: Number,
      required: [true, 'Product price is required'],
    },
    quantity: {
      type: Number,
      required: [true, 'Quantity is required'],
      min: [1, 'Quantity cannot be less than 1'],
      default: 1,
    },
    totalPrice: {
      type: Number,
      required: true,
    },
  },
  {
    _id: false,
  },
);

const cartShema = mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      unique: true,
    },
    items: [cartItemShema],

    totalQuantity: {
      type: Number,
      default: 0,
    },
    totalPrice: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  },
);

const Cart = mongoose.model('Cart', cartShema);

export default Cart;
