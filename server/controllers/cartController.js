const Cart = require('../models/Cart');
const Product = require('../models/Product');

const addToCart = async (req, res, next) => {
  try {
    const { productId, quantity = 1 } = req.body;
    const product = await Product.findById(productId);
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }
    const maxStock = Number(product.countInStock ?? product.stock ?? 0);
    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      cart = await Cart.create({ user: req.user._id, items: [] });
    }
    const existingItem = cart.items.find((item) => item.product.toString() === productId);
    const requestedQuantity = Math.max(1, Number(quantity) || 1);
    if (existingItem) {
      existingItem.quantity = Math.min(existingItem.quantity + requestedQuantity, maxStock || existingItem.quantity + requestedQuantity);
    } else {
      cart.items.push({
        product: product._id,
        name: product.name,
        image: product.images?.[0] || product.image,
        price: product.price,
        quantity: Math.min(requestedQuantity, maxStock || requestedQuantity),
      });
    }
    await cart.save();
    res.status(201).json(cart);
  } catch (error) {
    next(error);
  }
};

const getCart = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return res.json({ items: [] });
    }
    res.json(cart);
  } catch (error) {
    next(error);
  }
};

const updateCart = async (req, res, next) => {
  try {
    const { productId, quantity } = req.body;
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      res.status(404);
      throw new Error('Cart not found');
    }
    const item = cart.items.find((item) => item.product.toString() === productId);
    if (!item) {
      res.status(404);
      throw new Error('Cart item not found');
    }
    item.quantity = Math.max(1, Number(quantity) || 1);
    await cart.save();
    res.json(cart);
  } catch (error) {
    next(error);
  }
};

const removeFromCart = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      res.status(404);
      throw new Error('Cart not found');
    }
    cart.items = cart.items.filter((item) => item.product.toString() !== req.params.id);
    await cart.save();
    res.json(cart);
  } catch (error) {
    next(error);
  }
};

module.exports = { addToCart, getCart, updateCart, removeFromCart };
