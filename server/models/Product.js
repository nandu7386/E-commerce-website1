const mongoose = require('mongoose');

const reviewSchema = mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'User' },
    name: { type: String, required: true },
    title: { type: String, default: '' },
    rating: { type: Number, required: true },
    comment: { type: String, required: true },
    verifiedPurchase: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const productSchema = mongoose.Schema(
  {
    name: { type: String, required: true },
    description: { type: String, required: true },
    price: { type: Number, required: true, default: 0 },
    originalPrice: { type: Number, default: 0 },
    sellingPrice: { type: Number, default: 0 },
    discountPercentage: { type: Number, default: 0 },
    category: { type: String, required: true },
    subcategory: { type: String, default: '' },
    subCategory: { type: String, default: '' },
    brand: { type: String },
    model: { type: String, default: '' },
    sku: { type: String, default: '' },
    stock: { type: Number, required: true, default: 0 },
    countInStock: { type: Number, required: true, default: 0 },
    image: { type: String, default: '' },
    imageUrl: { type: String, default: '' },
    images: [{ type: String }],
    galleryImages: [{ type: String }],
    specifications: { type: Object, default: {} },
    rating: { type: Number, required: true, default: 0 },
    numReviews: { type: Number, required: true, default: 0 },
    reviews: [reviewSchema],
    featured: { type: Boolean, default: false },
    bestseller: { type: Boolean, default: false },
    newArrival: { type: Boolean, default: false },
    trending: { type: Boolean, default: false },
    colors: [{ type: String }],
    sizes: [{ type: String }],
    highlights: [{ type: String }],
    features: [{ type: String }],
    packageContents: [{ type: String }],
    dimensions: { type: String, default: '' },
    weight: { type: String, default: '' },
    color: { type: String, default: '' },
    material: { type: String, default: '' },
    countryOfOrigin: { type: String, default: 'India' },
    manufacturer: { type: String, default: '' },
    delivery: { type: String, default: 'Free delivery within 3-5 business days' },
    shippingInfo: { type: String, default: 'Free shipping and delivery in 3-5 business days across India' },
    returnPolicy: { type: String, default: '7-day easy return and replacement policy' },
    warranty: { type: String, default: '1 year warranty' },
  },
  { timestamps: true }
);

productSchema.pre('save', function (next) {
  if (this.stock === undefined && this.countInStock !== undefined) {
    this.stock = this.countInStock;
  }
  if (this.stock === undefined) {
    this.stock = 0;
  }
  if (this.countInStock === undefined) {
    this.countInStock = this.stock;
  }
  if (this.countInStock === undefined && this.stock !== undefined) {
    this.countInStock = this.stock;
  }
  if (!this.image && this.images && this.images.length > 0) {
    this.image = this.images[0];
  }
  if (!this.image && this.imageUrl) {
    this.image = this.imageUrl;
  }
  if (!this.imageUrl && this.image) {
    this.imageUrl = this.image;
  }
  if (!this.originalPrice || this.originalPrice <= 0) {
    this.originalPrice = this.price;
  }
  if (!this.sellingPrice || this.sellingPrice <= 0) {
    this.sellingPrice = this.price;
  }
  if (!this.discountPercentage && this.originalPrice > this.price) {
    this.discountPercentage = Math.round(((this.originalPrice - this.price) / this.originalPrice) * 100);
  }
  next();
});

productSchema.index({ category: 1, subcategory: 1, brand: 1, featured: 1, bestseller: 1, newArrival: 1 });

module.exports = mongoose.model('Product', productSchema);
