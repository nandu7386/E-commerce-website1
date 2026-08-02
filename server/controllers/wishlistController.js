const User = require('../models/User');
const Cart = require('../models/Cart');
const Product = require('../models/Product');

const addToWishlist = async (req, res, next) => {
  try {
    const { productId } = req.body;
    const product = await Product.findById(productId);
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }
    const user = await User.findById(req.user._id);
    if (user.wishlist.includes(productId)) {
      return res.status(200).json({ message: 'Product already in wishlist' });
    }
    user.wishlist.push(productId);
    await user.save();
    res.status(201).json({ wishlist: user.wishlist });
  } catch (error) {
    next(error);
  }
};

const getWishlist = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate('wishlist');
    res.json({ wishlist: user.wishlist || [] });
  } catch (error) {
    next(error);
  }
};

const removeFromWishlist = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    user.wishlist = user.wishlist.filter((item) => item.toString() !== req.params.id);
    await user.save();
    res.json({ wishlist: user.wishlist });
  } catch (error) {
    next(error);
  }
};

const moveToCart = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    const product = await Product.findById(req.params.id);
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }
    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      cart = await Cart.create({ user: req.user._id, items: [] });
    }
    const existingItem = cart.items.find((item) => item.product.toString() === product._id.toString());
    if (existingItem) {
      existingItem.quantity = Math.min(existingItem.quantity + 1, product.countInStock);
    } else {
      cart.items.push({
        product: product._id,
        name: product.name,
        image: product.images[0],
        price: product.price,
        quantity: 1,
      });
    }
    user.wishlist = user.wishlist.filter((item) => item.toString() !== req.params.id);
    await cart.save();
    await user.save();
    res.json({ wishlist: user.wishlist, cart });
  } catch (error) {
    next(error);
  }
};

module.exports = { addToWishlist, getWishlist, removeFromWishlist, moveToCart };
