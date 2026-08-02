const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');

const getDashboardStats = async (req, res, next) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalProducts = await Product.countDocuments();
    const totalOrders = await Order.countDocuments();
    const paidOrders = await Order.find({ isPaid: true });
    const totalRevenue = paidOrders.reduce((sum, order) => sum + order.totalPrice, 0);
    const pendingOrders = await Order.countDocuments({ status: 'Pending' });
    const deliveredOrders = await Order.countDocuments({ status: 'Delivered' });
    const lowStockProducts = await Product.find({ stock: { $lte: 10 } }).sort({ stock: 1 }).limit(5);

    const recentOrders = await Order.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('user', 'name email');

    const recentUsers = await User.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .select('-password');

    const topProducts = await Product.find()
      .sort({ rating: -1, numReviews: -1 })
      .limit(5)
      .select('name price stock rating numReviews');

    res.json({
      totalUsers,
      totalProducts,
      totalOrders,
      pendingOrders,
      deliveredOrders,
      totalRevenue: Number(totalRevenue.toFixed(2)),
      lowStockProducts,
      recentOrders,
      recentUsers,
      topProducts,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboardStats };
