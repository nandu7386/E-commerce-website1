const Product = require('../models/Product');
const { uploadImage } = require('../services/cloudinary');
const fs = require('fs');

const normalizeProduct = (product) => {
  const source = product && typeof product.toObject === 'function' ? product.toObject() : product;
  const imageUrl = source.imageUrl || source.image || source.images?.[0] || '';
  const images = source.images?.length ? source.images : source.galleryImages?.length ? source.galleryImages : (imageUrl ? [imageUrl] : []);
  const price = Number(source.price || 0) || 0;
  const originalPrice = Number(source.originalPrice || price) || 0;
  const discountPercentage = Number(source.discountPercentage || 0) || 0;

  return {
    ...source,
    imageUrl: imageUrl || '',
    image: imageUrl || '',
    images,
    subCategory: source.subCategory || source.subcategory || '',
    price,
    originalPrice,
    discountPercentage,
    stock: source.stock ?? source.countInStock ?? 0,
    countInStock: source.countInStock ?? source.stock ?? 0,
    rating: Number(source.rating || 0) || 0,
    numReviews: Number(source.numReviews || 0) || 0,
    featured: Boolean(source.featured),
    bestseller: Boolean(source.bestseller),
    newArrival: Boolean(source.newArrival),
    trending: Boolean(source.trending),
    colors: Array.isArray(source.colors) ? source.colors : [],
    sizes: Array.isArray(source.sizes) ? source.sizes : [],
    highlights: Array.isArray(source.highlights) ? source.highlights : [],
    features: Array.isArray(source.features) ? source.features : [],
    delivery: source.delivery || 'Free delivery within 3-5 business days',
    warranty: source.warranty || '1 year warranty',
  };
};

const getProducts = async (req, res, next) => {
  try {
    const pageSize = Number(req.query.pageSize) || 12;
    const page = Number(req.query.pageNumber) || 1;
    const {
      keyword = '',
      category,
      subcategory,
      minPrice,
      maxPrice,
      rating,
      discount,
      availability,
      featured,
      bestseller,
      newArrival,
      sort = 'latest',
    } = req.query;

    const filter = {};
    if (keyword) {
      filter.$or = [
        { name: { $regex: keyword, $options: 'i' } },
        { description: { $regex: keyword, $options: 'i' } },
        { brand: { $regex: keyword, $options: 'i' } },
        { category: { $regex: keyword, $options: 'i' } },
        { subcategory: { $regex: keyword, $options: 'i' } },
        { subCategory: { $regex: keyword, $options: 'i' } },
        { sku: { $regex: keyword, $options: 'i' } },
      ];
    }

    if (category) filter.category = category;
    if (subcategory) filter.subcategory = subcategory;

    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    if (rating) {
      filter.rating = { $gte: Number(rating) };
    }

    if (discount) {
      filter.discountPercentage = { $gte: Number(discount) };
    }

    if (availability === 'inStock') {
      filter.stock = { $gt: 0 };
    } else if (availability === 'outOfStock') {
      filter.stock = { $lte: 0 };
    }

    if (featured !== undefined) {
      filter.featured = featured === 'true' || featured === true || featured === '1';
    }
    if (bestseller !== undefined) {
      filter.bestseller = bestseller === 'true' || bestseller === true || bestseller === '1';
    }
    if (newArrival !== undefined) {
      filter.newArrival = newArrival === 'true' || newArrival === true || newArrival === '1';
    }

    let query = Product.find(filter);
    if (sort === 'priceLowToHigh' || sort === 'priceAsc') {
      query = query.sort({ price: 1 });
    } else if (sort === 'priceHighToLow' || sort === 'priceDesc') {
      query = query.sort({ price: -1 });
    } else if (sort === 'highestRated') {
      query = query.sort({ rating: -1, numReviews: -1 });
    } else if (sort === 'bestSelling') {
      query = query.sort({ bestseller: -1, numReviews: -1, rating: -1 });
    } else if (sort === 'popularity' || sort === 'mostReviewed') {
      query = query.sort({ numReviews: -1, rating: -1 });
    } else if (sort === 'discount') {
      query = query.sort({ discountPercentage: -1, price: 1 });
    } else {
      query = query.sort({ createdAt: -1 });
    }

    const count = await Product.countDocuments(filter);
    const products = await query.limit(pageSize).skip(pageSize * (page - 1));
    const normalizedProducts = products.map(normalizeProduct);

    res.json({ products: normalizedProducts, page, pages: Math.ceil(count / pageSize), count });
  } catch (error) {
    next(error);
  }
};

const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }
    res.json(normalizeProduct(product));
  } catch (error) {
    next(error);
  }
};

const getProductReviews = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }
    res.json(product.reviews);
  } catch (error) {
    next(error);
  }
};

const addProductReview = async (req, res, next) => {
  try {
    const { rating, comment } = req.body;
    const product = await Product.findById(req.params.id);
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }
    const alreadyReviewed = product.reviews.some(
      (review) => review.user.toString() === req.user._id.toString()
    );
    if (alreadyReviewed) {
      res.status(400);
      throw new Error('You have already reviewed this product');
    }

    const parsedRating = Number(rating);
    if (!Number.isFinite(parsedRating) || parsedRating < 1 || parsedRating > 5) {
      res.status(400);
      throw new Error('Rating must be between 1 and 5');
    }
    if (!comment || comment.trim().length === 0) {
      res.status(400);
      throw new Error('Review comment is required');
    }

    const review = {
      user: req.user._id,
      name: req.user.name,
      rating: parsedRating,
      comment: comment.trim(),
    };
    product.reviews.push(review);
    product.numReviews = product.reviews.length;
    product.rating = Number(
      (product.reviews.reduce((sum, reviewItem) => sum + reviewItem.rating, 0) / product.reviews.length).toFixed(1)
    );
    await product.save();
    res.status(201).json({ message: 'Review added successfully', product });
  } catch (error) {
    next(error);
  }
};

const createProduct = async (req, res, next) => {
  try {
    const {
      name,
      description,
      price,
      originalPrice,
      discountPercentage,
      category,
      subcategory,
      brand,
      stock,
      countInStock,
      image,
      sku,
      rating,
      reviewCount,
      featured,
      bestseller,
      newArrival,
      specifications,
    } = req.body;
    const fallbackImage = 'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=800&q=80';
    const uploadedImages = [];

    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        try {
          const result = await uploadImage(file.path);
          uploadedImages.push(result.secure_url);
        } catch (error) {
          uploadedImages.push(fallbackImage);
        } finally {
          if (fs.existsSync(file.path)) {
            fs.unlinkSync(file.path);
          }
        }
      }
    }

    const finalImages = uploadedImages.length > 0 ? uploadedImages : [image || fallbackImage];
    const parsedStock = Number(stock ?? countInStock ?? 0);

    const product = await Product.create({
      name: name.trim(),
      description: description.trim(),
      price: Number(price),
      originalPrice: Number(originalPrice || price),
      discountPercentage: Number(discountPercentage || 0),
      category: category.trim(),
      subcategory: subcategory ? subcategory.trim() : '',
      brand: brand ? brand.trim() : 'Generic',
      sku: sku ? sku.trim() : `${category}-${Date.now()}`,
      stock: parsedStock,
      countInStock: parsedStock,
      image: finalImages[0],
      images: finalImages,
      specifications: specifications ? JSON.parse(specifications) : {},
      rating: Number(rating || 0),
      numReviews: Number(reviewCount || 0),
      featured: Boolean(featured),
      bestseller: Boolean(bestseller),
      newArrival: Boolean(newArrival),
    });
    res.status(201).json(product);
  } catch (error) {
    next(error);
  }
};

const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }
    const { name, description, price, originalPrice, discountPercentage, category, subcategory, brand, stock, countInStock, image, sku, rating, reviewCount, featured, bestseller, newArrival, specifications } = req.body;
    product.name = name ? name.trim() : product.name;
    product.description = description ? description.trim() : product.description;
    product.price = price ? Number(price) : product.price;
    product.originalPrice = originalPrice ? Number(originalPrice) : product.originalPrice;
    product.discountPercentage = discountPercentage ? Number(discountPercentage) : product.discountPercentage;
    product.category = category ? category.trim() : product.category;
    product.subcategory = subcategory ? subcategory.trim() : product.subcategory;
    product.brand = brand ? brand.trim() : product.brand;
    product.sku = sku ? sku.trim() : product.sku;
    product.rating = rating ? Number(rating) : product.rating;
    product.numReviews = reviewCount ? Number(reviewCount) : product.numReviews;
    product.featured = featured !== undefined ? Boolean(featured) : product.featured;
    product.bestseller = bestseller !== undefined ? Boolean(bestseller) : product.bestseller;
    product.newArrival = newArrival !== undefined ? Boolean(newArrival) : product.newArrival;
    product.specifications = specifications ? (typeof specifications === 'string' ? JSON.parse(specifications) : specifications) : product.specifications;
    const parsedStock = Number(stock ?? countInStock ?? product.stock ?? product.countInStock ?? 0);
    product.stock = parsedStock;
    product.countInStock = parsedStock;
    if (image) {
      product.image = image;
      product.images = [image];
    }
    if (req.files && req.files.length > 0) {
      const images = [];
      for (const file of req.files) {
        try {
          const result = await uploadImage(file.path);
          images.push(result.secure_url);
        } catch (error) {
          images.push('https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=800&q=80');
        } finally {
          if (fs.existsSync(file.path)) {
            fs.unlinkSync(file.path);
          }
        }
      }
      product.images = images;
      product.image = images[0];
    }
    const updatedProduct = await product.save();
    res.json(updatedProduct);
  } catch (error) {
    next(error);
  }
};

const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      res.status(404);
      throw new Error('Product not found');
    }
    await product.deleteOne();
    res.json({ message: 'Product removed' });
  } catch (error) {
    next(error);
  }
};

const getCategories = async (req, res, next) => {
  try {
    const categories = await Product.distinct('category');
    res.json(categories);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProducts,
  getProductById,
  getProductReviews,
  addProductReview,
  createProduct,
  updateProduct,
  deleteProduct,
  getCategories,
};
