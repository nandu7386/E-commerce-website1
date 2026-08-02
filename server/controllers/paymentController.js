const Cart = require('../models/Cart');

const getStripe = () => {
  if (!process.env.STRIPE_SECRET_KEY) {
    throw new Error('Stripe secret key is not configured');
  }

  return require('stripe')(process.env.STRIPE_SECRET_KEY);
};

const calculateCartTotals = (items) => {
  const itemsPrice = items.reduce(
    (sum, item) => sum + Number(item.price) * Number(item.quantity),
    0
  );
  const shippingPrice = itemsPrice > 100 ? 0 : 10;
  const taxPrice = Number((itemsPrice * 0.1).toFixed(2));
  const totalPrice = Number((itemsPrice + shippingPrice + taxPrice).toFixed(2));

  return { itemsPrice, shippingPrice, taxPrice, totalPrice };
};

const createPaymentIntent = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart || cart.items.length === 0) {
      res.status(400);
      throw new Error('Cart is empty');
    }

    const { totalPrice } = calculateCartTotals(cart.items);
    const paymentIntent = await getStripe().paymentIntents.create({
      amount: Math.round(totalPrice * 100),
      currency: 'usd',
      metadata: {
        userId: req.user._id.toString(),
      },
      automatic_payment_methods: {
        enabled: true,
      },
    });

    res.status(201).json({
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id,
      totalPrice,
    });
  } catch (error) {
    next(error);
  }
};

const verifyPayment = async (req, res, next) => {
  try {
    const { paymentIntentId } = req.body;
    if (!paymentIntentId) {
      res.status(400);
      throw new Error('Payment intent ID is required');
    }

    const paymentIntent = await getStripe().paymentIntents.retrieve(paymentIntentId);
    res.json({
      id: paymentIntent.id,
      status: paymentIntent.status,
      paid: paymentIntent.status === 'succeeded',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { createPaymentIntent, verifyPayment };
