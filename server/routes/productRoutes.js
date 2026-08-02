const express = require('express');
const {
  getProducts,
  getProductById,
  getProductReviews,
  addProductReview,
  createProduct,
  updateProduct,
  deleteProduct,
  getCategories,
} = require('../controllers/productController');
const { protect, admin } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');
const { validateRequest, productValidation, reviewValidation } = require('../middleware/validationMiddleware');

const router = express.Router();

router
  .route('/')
  .get(getProducts)
  .post(protect, admin, upload.array('images', 5), productValidation, validateRequest, createProduct);

router.get('/categories', getCategories);

router
  .route('/:id')
  .get(getProductById)
  .put(protect, admin, upload.array('images', 5), productValidation, validateRequest, updateProduct)
  .delete(protect, admin, deleteProduct);

router
  .route('/:id/reviews')
  .get(getProductReviews)
  .post(protect, reviewValidation, validateRequest, addProductReview);

module.exports = router;
