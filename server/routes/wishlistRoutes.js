const express = require('express');
const {
  addToWishlist,
  getWishlist,
  removeFromWishlist,
  moveToCart,
} = require('../controllers/wishlistController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/add', protect, addToWishlist);
router.get('/', protect, getWishlist);
router.delete('/:id', protect, removeFromWishlist);
router.post('/:id/move-to-cart', protect, moveToCart);

module.exports = router;
