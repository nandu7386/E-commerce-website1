const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Product = require('../models/Product');
const https = require('https');

dotenv.config();

const fetchProducts = () => {
  return new Promise((resolve, reject) => {
    // limit=0 fetches all products in DummyJSON
    https.get('https://dummyjson.com/products?limit=0', res => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve(JSON.parse(data).products);
        } catch (err) {
          reject(err);
        }
      });
    }).on('error', err => {
      reject(err);
    });
  });
};

const dummyUserIds = [
  new mongoose.Types.ObjectId(),
  new mongoose.Types.ObjectId(),
  new mongoose.Types.ObjectId(),
  new mongoose.Types.ObjectId(),
  new mongoose.Types.ObjectId()
];

const indianNames = [
  'Rahul Sharma', 'Priya Patel', 'Amit Singh', 'Neha Gupta',
  'Vikram Kumar', 'Sneha Iyer', 'Arjun Reddy', 'Kavita Joshi',
  'Rohan Desai', 'Anjali Menon'
];

const reviewComments = {
  5: ['Excellent quality and worth the price', 'Absolutely amazing!', 'Highly recommended, very satisfied.', 'Best purchase I made recently.', 'Perfect product, fast delivery.'],
  4: ['Good product, but packaging could be better.', 'Nice quality, reasonable price.', 'Satisfied with the purchase.', 'Works as expected, good value.', 'Very good, no major issues.']
};

mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(async () => {
  console.log('MongoDB connected:', mongoose.connection.host);
  try {
    const rawProducts = await fetchProducts();
    console.log(`Fetched ${rawProducts.length} products from DummyJSON.`);

    await Product.deleteMany({});
    console.log('Cleared existing data.');

    const formattedProducts = rawProducts.map(p => {
      // Map DummyJSON to MongoDB Schema
      
      const usdPrice = Number(p.price) || 0;
      const discountPercentage = Number(p.discountPercentage) || 0;
      
      const sellingPrice = Math.round(usdPrice * 84);
      const originalPrice = discountPercentage > 0 
        ? Math.round(sellingPrice / (1 - (discountPercentage / 100))) 
        : sellingPrice;

      let normalizedRating = Number(p.rating) || 0;
      if (normalizedRating > 0 && normalizedRating < 4.0) {
        normalizedRating = 4.0;
      }

      const generateReview = (ratingValue) => {
        const name = indianNames[Math.floor(Math.random() * indianNames.length)];
        const comments = reviewComments[ratingValue] || reviewComments[5];
        const comment = comments[Math.floor(Math.random() * comments.length)];
        return {
          user: dummyUserIds[Math.floor(Math.random() * dummyUserIds.length)],
          name: name,
          rating: ratingValue,
          comment: comment,
          verifiedPurchase: true
        };
      };

      const mappedReviews = [];
      const numReviewsToGenerate = Math.floor(Math.random() * 4) + 2; // Generate 2 to 5 reviews
      
      for (let i = 0; i < numReviewsToGenerate; i++) {
        let genRating = 5;
        if (normalizedRating >= 4.8) {
          genRating = Math.random() < 0.8 ? 5 : 4;
        } else {
          genRating = Math.random() < 0.5 ? 5 : 4;
        }
        mappedReviews.push(generateReview(genRating));
      }

      const thumbnail = (p.images && p.images.length > 0) ? p.images[0] : (p.thumbnail || '');

      return {
        name: p.title,
        description: p.description,
        price: sellingPrice,
        originalPrice: originalPrice,
        sellingPrice: sellingPrice,
        discountPercentage: discountPercentage,
        category: p.category,
        brand: p.brand || 'Generic',
        sku: p.sku || '',
        stock: p.stock,
        countInStock: p.stock,
        image: thumbnail,
        imageUrl: thumbnail,
        images: p.images || [thumbnail],
        rating: normalizedRating,
        numReviews: mappedReviews.length,
        reviews: mappedReviews,
        specifications: {
          Weight: p.weight ? p.weight + 'g' : 'N/A',
          Dimensions: p.dimensions ? `${p.dimensions.width}x${p.dimensions.height}x${p.dimensions.depth}` : 'N/A'
        },
        features: p.tags || [],
        warranty: p.warrantyInformation || 'Standard warranty',
        shippingInfo: p.shippingInformation || 'Standard shipping',
        returnPolicy: p.returnPolicy || '7-day return policy',
      };
    });

    await Product.insertMany(formattedProducts);
    console.log(`Data Imported Successfully! Added ${formattedProducts.length} products.`);
    process.exit();
  } catch (err) {
    console.error('Error importing data:', err);
    process.exit(1);
  }
}).catch(err => {
  console.error('Connection error:', err);
  process.exit(1);
});
