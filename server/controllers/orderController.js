const Order = require('../models/Order');
const Cart = require('../models/Cart');

const getStripe = () => {
  if (!process.env.STRIPE_SECRET_KEY) {
    throw new Error('Stripe secret key is not configured');
  }

  return require('stripe')(process.env.STRIPE_SECRET_KEY);
};

const createOrder = async (req, res, next) => {
  try {
    const { shippingAddress, paymentMethod = 'cod', paymentIntentId } = req.body;
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart || cart.items.length === 0) {
      res.status(400);
      throw new Error('Cart is empty');
    }

    let paymentStatus = 'Pending';
    let paymentResult = {
      id: paymentIntentId || 'cod',
      status: 'Pending',
      transactionId: paymentIntentId || 'cod',
      update_time: new Date().toISOString(),
      email_address: req.user.email,
    };

    if (paymentMethod !== 'cod') {
      paymentStatus = 'Paid';
      paymentResult = {
        id: paymentIntentId || 'simulated_payment',
        status: 'succeeded',
        transactionId: paymentIntentId || 'simulated_transaction',
        update_time: new Date().toISOString(),
        email_address: req.user.email,
      };
    }

    const orderItems = cart.items.map((item) => ({
      product: item.product,
      name: item.name,
      image: item.image,
      price: item.price,
      quantity: item.quantity,
    }));
    const itemsPrice = cart.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const shippingPrice = itemsPrice > 100 ? 0 : 10;
    const taxPrice = Number((itemsPrice * 0.1).toFixed(2));
    const totalPrice = Number((itemsPrice + shippingPrice + taxPrice).toFixed(2));
    const order = await Order.create({
      user: req.user._id,
      items: orderItems,
      shippingAddress: shippingAddress || req.user.address || {
        street: '',
        city: '',
        state: '',
        zip: '',
        country: '',
      },
      paymentMethod,
      paymentStatus,
      paymentResult,
      itemsPrice,
      shippingPrice,
      taxPrice,
      totalPrice,
      status: 'Pending',
      isPaid: paymentStatus === 'Paid',
      paidAt: paymentStatus === 'Paid' ? Date.now() : null,
    });
    await Cart.findOneAndDelete({ user: req.user._id });
    res.status(201).json(order);
  } catch (error) {
    next(error);
  }
};

const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    next(error);
  }
};

const getOrders = async (req, res, next) => {
  try {
    const orders = await Order.find().populate('user', 'id name email').sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    next(error);
  }
};

const updateOrderStatus = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      res.status(404);
      throw new Error('Order not found');
    }
    order.status = req.body.status || order.status;
    if (order.status === 'Delivered') {
      order.isDelivered = true;
      order.deliveredAt = Date.now();
    }
    const updatedOrder = await order.save();
    res.json(updatedOrder);
  } catch (error) {
    next(error);
  }
};

module.exports = { createOrder, getMyOrders, getOrders, updateOrderStatus };
