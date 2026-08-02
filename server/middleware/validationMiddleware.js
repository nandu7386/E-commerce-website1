const { validationResult, body } = require('express-validator');

const validateRequest = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400);
    throw new Error(errors.array().map((e) => e.msg).join(', '));
  }
  next();
};

const registerValidation = [
  body('name').trim().notEmpty().withMessage('Name is required').isLength({ min: 2, max: 50 }).withMessage('Name must be between 2 and 50 characters'),
  body('email').trim().isEmail().withMessage('Please enter a valid email address'),
  body('phone').trim().notEmpty().withMessage('Phone number is required').matches(/^\d{10}$/).withMessage('Phone number must be 10 digits'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
];

const loginValidation = [
  body('email').trim().isEmail().withMessage('Please enter a valid email address'),
  body('password').notEmpty().withMessage('Password is required'),
];

const productValidation = [
  body('name').trim().notEmpty().withMessage('Product name is required'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('price').isNumeric().withMessage('Price must be a number').custom((value) => value > 0).withMessage('Price must be greater than 0'),
  body('category').trim().notEmpty().withMessage('Category is required'),
  body('stock').optional({ nullable: true }).isNumeric().withMessage('Stock must be a number'),
  body('countInStock').optional({ nullable: true }).isNumeric().withMessage('Stock must be a number'),
];

const reviewValidation = [
  body('rating').isNumeric().withMessage('Rating must be a number').custom((value) => value >= 1 && value <= 5).withMessage('Rating must be between 1 and 5'),
  body('comment').trim().notEmpty().withMessage('Comment is required'),
];

const orderValidation = [
  body('shippingAddress').notEmpty().withMessage('Shipping address is required'),
  body('paymentMethod').notEmpty().withMessage('Payment method is required'),
];

module.exports = { validateRequest, registerValidation, loginValidation, productValidation, reviewValidation, orderValidation };
