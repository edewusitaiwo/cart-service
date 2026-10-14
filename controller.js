import Cart from './model.js';
import catchAsync from './utils/catchAsync.js';
import AppError from './utils/appError.js';
import axios from 'axios';

export const getMyCart = catchAsync(async (req, res, next) => {
  const cart = await Cart.findOne({
    user: req.user.id,
  });

  if (!cart) {
    return res.status(200).json({
      status: 'success',
      data: {
        cart: {
          items: [],
          totalQuantity: 0,
          totalPrice: 0,
        },
      },
    });
  }

  res.status(200).json({
    status: 'success',
    results: cart.items.length,
    data: {
      cart,
    },
  });
});

export const addToCart = catchAsync(async (req, res, next) => {
  const { productId, quantity = 1 } = req.body;

  if (!productId) {
    return next(new AppError('Product ID is required', 400));
  }

  if (quantity < 1) {
    return next(new AppError('Quantity must be at least 1', 400));
  }

  const cart = await Cart.findOne({
    user: req.user.id,
  });

  if (cart) {
    const existingItem = cart.items.find(
      (item) => item.product.toString() === productId,
    );

    if (existingItem) {
      return next(new AppError('This product is already in your cart', 400));
    }
  }

  const token = req.headers.authorization;

  const response = await axios.get(
    `${process.env.PRODUCT_SERVICE_URL}/api/v1/products/${productId}`,
    {
      headers: {
        Authorization: token,
      },
    },
  );

  const product = response.data.data.product;

  if (!product) {
    return next(new AppError('Product not found', 404));
  }

  // -----------------------------------------
  // STOCK VALIDATION (Backend protection)
  // -----------------------------------------
  if (product.stock === 0) {
    return next(new AppError('This product is out of stock', 400));
  }

  if (quantity > product.stock) {
    return next(
      new AppError(`Only ${product.stock} units are available in stock`, 400),
    );
  }
  // -----------------------------------------

  let userCart = cart;

  if (!userCart) {
    userCart = await Cart.create({
      user: req.user.id,
      items: [],
    });
  }

  userCart.items.push({
    product: product._id,
    name: product.name,
    image: product.images[0],
    price: product.price,
    quantity,
    totalPrice: product.price * quantity,
  });

  userCart.totalQuantity = userCart.items.reduce(
    (total, item) => total + item.quantity,
    0,
  );

  userCart.totalPrice = userCart.items.reduce(
    (total, item) => total + item.totalPrice,
    0,
  );

  await userCart.save();

  res.status(201).json({
    status: 'success',
    results: userCart.items.length,
    data: {
      cart: userCart,
    },
  });
});

export const updateCartItem = catchAsync(async (req, res, next) => {
  const { productId } = req.params;
  const { action, quantity = 1 } = req.body;

  const cart = await Cart.findOne({ user: req.user.id });

  if (!cart) {
    return next(new AppError('Cart not found', 404));
  }

  const item = cart.items.find((item) => item.product.toString() === productId);

  if (!item) {
    return next(new AppError('Product not found in the cart', 404));
  }

  // -----------------------------------------
  // CALCULATE TARGET QUANTITY FOR VALIDATION
  // -----------------------------------------
  let targetQuantity = item.quantity;

  if (action === 'increase') {
    targetQuantity += quantity;
  } else if (action === 'set') {
    targetQuantity = quantity;
  }

  // -----------------------------------------
  // STOCK VALIDATION FOR INCREASE / SET
  // -----------------------------------------
  if ((action === 'increase' || action === 'set') && targetQuantity > 0) {
    const token = req.headers.authorization;

    const response = await axios.get(
      `${process.env.PRODUCT_SERVICE_URL}/api/v1/products/${productId}`,
      {
        headers: {
          Authorization: token,
        },
      },
    );

    const product = response.data.data.product;

    if (!product) {
      return next(new AppError('Product not found', 404));
    }

    if (product.stock === 0) {
      return next(new AppError('This product is out of stock', 400));
    }

    if (targetQuantity > product.stock) {
      return next(
        new AppError(`Only ${product.stock} units are available in stock`, 400),
      );
    }
  }
  // -----------------------------------------

  switch (action) {
    case 'increase':
      item.quantity += quantity;
      break;

    case 'decrease':
      item.quantity -= quantity;

      if (item.quantity <= 0) {
        cart.items = cart.items.filter(
          (item) => item.product.toString() !== productId,
        );
      }
      break;

    case 'set':
      if (quantity <= 0) {
        cart.items = cart.items.filter(
          (item) => item.product.toString() !== productId,
        );
      } else {
        item.quantity = quantity;
      }
      break;

    default:
      return next(new AppError('Invalid action', 400));
  }

  // Recalculate totals if items still exist
  item.totalPrice = item.price * item.quantity;

  cart.totalQuantity = cart.items.reduce(
    (total, cartItem) => total + Number(cartItem.quantity),
    0,
  );

  cart.totalPrice = cart.items.reduce(
    (total, cartItem) => total + Number(cartItem.totalPrice),
    0,
  );

  await cart.save();

  res.status(200).json({
    status: 'success',
    data: {
      cart,
    },
  });
});

export const increaseQuantity = catchAsync(async (req, res, next) => {
  const { productId } = req.params;

  const cart = await Cart.findOne({ user: req.user.id });

  if (!cart) {
    return next(new AppError('Cart not found', 404));
  }

  const item = cart.items.find((item) => item.product.toString() === productId);

  if (!item) {
    return next(new AppError('Product not found in the cart', 404));
  }

  item.quantity += 1;

  item.totalPrice = item.price * item.quantity;

  cart.totalQuantity = cart.items.reduce(
    (total, item) => total + Number(item.quantity),
    0,
  );

  cart.totalPrice = cart.items.reduce(
    (total, item) => total + Number(item.totalPrice),
    0,
  );

  await cart.save();

  res.status(200).json({
    status: 'success',
    data: {
      cart,
    },
  });
});

export const decreaseQuantity = catchAsync(async (req, res, next) => {
  const { productId } = req.params;

  const cart = await Cart.findOne({ user: req.user.id });

  if (!cart) {
    return next(new AppError('Cart not found', 404));
  }

  const item = cart.items.find((item) => item.product.toString() === productId);

  if (!item) {
    return next(new AppError('Product not found in the cart', 404));
  }

  if (item.quantity <= 1) {
    return next(new AppError('Quantity cannot be less than 1', 400));
  }

  item.quantity -= 1;

  item.totalPrice = item.price * item.quantity;

  cart.totalQuantity = cart.items.reduce(
    (total, item) => total + item.quantity,
    0,
  );

  cart.totalPrice = cart.items.reduce(
    (total, item) => total + item.totalPrice,
    0,
  );

  await cart.save();

  res.status(200).json({
    status: 'success',
    data: {
      cart,
    },
  });
});

export const deleteCartItem = catchAsync(async (req, res, next) => {
  const { productId } = req.params;

  const cart = await Cart.findOne({ user: req.user.id });

  if (!cart) {
    return next(new AppError('Cart not found', 404));
  }

  const itemIndex = cart.items.findIndex(
    (item) => item.product.toString() === productId,
  );

  if (itemIndex === -1) {
    return next(new AppError('Product not found in the cart', 404));
  }

  cart.items.splice(itemIndex, 1);

  if (cart.items.length === 0) {
    await Cart.findByIdAndDelete(cart._id);

    return res.status(204).json({
      status: 'success',
      data: {
        cart: {
          totalQuantity: 0,
          totalPrice: 0,
        },
      },
    });
  }

  cart.totalQuantity = cart.items.reduce(
    (total, item) => total + item.quantity,
    0,
  );

  cart.totalPrice = cart.items.reduce(
    (total, item) => total + item.totalPrice,
    0,
  );

  await cart.save();

  res.status(200).json({
    status: 'success',
    data: {
      cart,
    },
  });
});

export const deleteCart = catchAsync(async (req, res, next) => {
  const cart = await Cart.findOneAndDelete({
    user: req.user.id,
  });

  if (!cart) {
    return next(new AppError('Cart not found', 404));
  }

  res.status(204).send();
});
