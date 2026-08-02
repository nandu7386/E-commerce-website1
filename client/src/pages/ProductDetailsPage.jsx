import { useEffect, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import api from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { toast } from 'react-hot-toast';

const ProductDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState('');
  const [relatedProducts, setRelatedProducts] = useState([]);

  const fetchProduct = async () => {
    setLoading(true);
    try {
      const response = await api.get(`/products/${id}`);
      setProduct(response.data);
      setSelectedImage(response.data?.imageUrl || response.data?.image || response.data?.images?.[0] || fallbackImage);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to load product');
    } finally {
      setLoading(false);
    }
  };

  const fetchRelatedProducts = async (category) => {
    if (!category) return;
    try {
      const response = await api.get('/products', { params: { category, pageSize: 4, pageNumber: 1 } });
      const items = Array.isArray(response?.data?.products) ? response.data.products : [];
      setRelatedProducts(items.filter((item) => item._id !== id).slice(0, 4));
    } catch (err) {
      // ignore related product errors
    }
  };

  useEffect(() => {
    fetchProduct();
  }, [id]);

  useEffect(() => {
    if (product?.category) {
      fetchRelatedProducts(product.category);
    }
  }, [product?.category, id]);

  const addToCart = async () => {
    try {
      await api.post('/cart/add', { productId: id, quantity });
      toast.success('Added to cart');
      navigate('/cart');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to add item to cart');
    }
  };

  const submitReview = async (event) => {
    event.preventDefault();
    try {
      await api.post(`/products/${id}/reviews`, { rating, comment });
      toast.success('Review submitted successfully');
      setComment('');
      setRating(5);
      fetchProduct();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to submit review');
    }
  };

  const addToWishlist = async () => {
    try {
      await api.post('/wishlist/add', { productId: id });
      toast.success('Product added to wishlist');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to add to wishlist');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="h-12 w-12 animate-spin rounded-full border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (!product) {
    return <div className="rounded-3xl bg-white p-10 text-center text-slate-600 shadow-sm">Product not found.</div>;
  }

  const fallbackImage = 'https://placehold.co/600x600/f8fafc/94a3b8?text=Image+Unavailable';
  const image = product.imageUrl || product.image || product.images?.[0] || fallbackImage;
  const images = Array.isArray(product.images) && product.images.length > 0 ? product.images : [image];
  const mainImage = selectedImage || image;
  const productRating = Number(product.rating || 0).toFixed(1);
  const reviewCount = Number(product.numReviews || 0);
  const price = Number(product.price || 0);
  const originalPrice = Number(product.originalPrice || price || 0);
  const discount = product.discountPercentage || Math.max(0, Math.round(((originalPrice - price) / originalPrice) * 100));
  const inStock = Number(product.countInStock ?? product.stock ?? 0) > 0;
  const specs = product.specifications && typeof product.specifications === 'object' ? product.specifications : {};
  const highlights = Array.isArray(product.highlights) && product.highlights.length > 0 ? product.highlights : ['Premium quality materials', 'Trusted brand warranty', 'Fast delivery across India'];
  const features = Array.isArray(product.features) && product.features.length > 0 ? product.features : ['Premium quality build', 'Reliable after-sales support', 'Easy returns and exchange'];
  const deliveryText = product.delivery || 'Free delivery within 3-5 business days';
  const warrantyText = product.warranty || '1 year warranty';
  const colors = Array.isArray(product.colors) && product.colors.length > 0 ? product.colors : ['Black', 'Silver'];
  const sizes = Array.isArray(product.sizes) && product.sizes.length > 0 ? product.sizes : [];

  return (
    <div className="grid gap-10 lg:grid-cols-[1.4fr_0.9fr]">
      <div className="rounded-3xl bg-white p-6 shadow-sm">
        <div className="grid gap-4 md:grid-cols-[1.2fr_0.3fr]">
          <img src={mainImage} alt={product.name} className="h-[420px] w-full rounded-3xl object-cover" />
          <div className="flex flex-col gap-3">
            {images.slice(0, 4).map((img, index) => (
              <button key={`${img}-${index}`} type="button" onClick={() => setSelectedImage(img)} className="overflow-hidden rounded-2xl border border-slate-200">
                <img src={img} alt={`${product.name} ${index + 1}`} className="h-24 w-full object-cover" />
              </button>
            ))}
          </div>
        </div>
        <h1 className="mt-8 text-3xl font-semibold text-slate-900">{product.name}</h1>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <span className="font-semibold text-indigo-600">{productRating} ★</span>
          <span className="text-sm text-slate-500">{reviewCount} review{reviewCount !== 1 ? 's' : ''}</span>
          <span className={inStock ? 'rounded-full bg-emerald-100 px-3 py-1 text-sm text-emerald-700' : 'rounded-full bg-rose-100 px-3 py-1 text-sm text-rose-700'}>
            {inStock ? 'In stock' : 'Out of stock'}
          </span>
        </div>
        <p className="mt-4 text-slate-600">{product.description}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <span className="rounded-full bg-indigo-100 px-4 py-2 text-indigo-700">Category: {product.category}</span>
          <span className="rounded-full bg-slate-100 px-4 py-2 text-slate-700">Brand: {product.brand || 'Generic'}</span>
          <span className="rounded-full bg-amber-100 px-4 py-2 text-amber-700">{discount}% off</span>
        </div>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {[
            ['Brand', product.brand || 'Generic'],
            ['Model', product.model || 'Standard'],
            ['Dimensions', product.dimensions || 'As per manufacturer'],
            ['Weight', product.weight || 'As per manufacturer'],
            ['Color', product.color || 'As per availability'],
            ['Material', product.material || 'As per manufacturer'],
            ['Warranty', product.warranty || '1 year manufacturer warranty'],
            ['Country of Origin', product.countryOfOrigin || 'India'],
            ['Manufacturer', product.manufacturer || product.brand || 'Generic'],
          ].map(([label, value]) => (
            <div key={label} className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{label}</p>
              <p className="mt-1 text-sm font-medium text-slate-700">{value}</p>
            </div>
          ))}
        </div>
        <div className="mt-8 rounded-3xl bg-slate-50 p-5">
          <h2 className="text-xl font-semibold text-slate-900">Highlights</h2>
          <ul className="mt-3 space-y-2 text-sm text-slate-600">
            {highlights.map((item) => (
              <li key={item} className="flex items-center gap-2"><span className="text-indigo-600">✓</span>{item}</li>
            ))}
          </ul>
        </div>
        <div className="mt-8 rounded-3xl bg-slate-50 p-5">
          <h2 className="text-xl font-semibold text-slate-900">Features</h2>
          <ul className="mt-3 grid gap-2 text-sm text-slate-600 md:grid-cols-2">
            {features.map((item) => (
              <li key={item} className="rounded-2xl border border-slate-200 bg-white p-3">{item}</li>
            ))}
          </ul>
        </div>
        <div className="mt-8 rounded-3xl bg-slate-50 p-5">
          <h2 className="text-xl font-semibold text-slate-900">Specifications</h2>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {Object.entries(specs).slice(0, 10).map(([key, value]) => (
              <div key={key} className="rounded-2xl border border-slate-200 bg-white p-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{key}</p>
                <p className="mt-1 text-sm text-slate-700">{String(value)}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-8 rounded-3xl bg-slate-50 p-5">
          <h2 className="text-xl font-semibold text-slate-900">Package Contents</h2>
          <ul className="mt-3 grid gap-2 text-sm text-slate-600 md:grid-cols-2">
            {(Array.isArray(product.packageContents) && product.packageContents.length > 0 ? product.packageContents : ['Main unit', 'User guide', 'Warranty card']).map((item) => (
              <li key={item} className="rounded-2xl border border-slate-200 bg-white p-3">{item}</li>
            ))}
          </ul>
        </div>
        <div className="mt-8 rounded-3xl bg-slate-50 p-5">
          <h2 className="text-xl font-semibold text-slate-900">Shipping & Returns</h2>
          <div className="mt-3 space-y-2 text-sm text-slate-600">
            <p><span className="font-semibold text-slate-900">Shipping:</span> {product.shippingInfo || 'Free shipping on prepaid orders and delivery in 3-5 business days.'}</p>
            <p><span className="font-semibold text-slate-900">Return Policy:</span> {product.returnPolicy || '7-day easy returns and replacement on unused products.'}</p>
          </div>
        </div>
      </div>
      <div className="space-y-4 rounded-3xl bg-white p-6 shadow-sm">
        <div>
          {originalPrice > price && (
            <p className="text-sm text-slate-400 line-through">₹{Number(originalPrice).toLocaleString('en-IN')}</p>
          )}
          <p className="text-2xl font-bold text-indigo-600">₹{Number(price).toLocaleString('en-IN')}</p>
          <p className="mt-2 text-sm text-slate-500">Stock: {product.countInStock ?? product.stock ?? 0}</p>
          <div className="mt-3 space-y-2 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
            <p><span className="font-semibold text-slate-900">Delivery:</span> {deliveryText}</p>
            <p><span className="font-semibold text-slate-900">Warranty:</span> {warrantyText}</p>
            <p><span className="font-semibold text-slate-900">Colors:</span> {colors.join(', ')}</p>
            {sizes.length > 0 && <p><span className="font-semibold text-slate-900">Sizes:</span> {sizes.join(', ')}</p>}
          </div>
        </div>
        <div className="grid gap-3">
          <label className="block text-slate-700">Quantity</label>
          <input
            type="number"
            min="1"
            max={product.countInStock ?? product.stock ?? 0}
            value={quantity}
            onChange={(e) => setQuantity(Number(e.target.value))}
            className="w-full rounded-2xl border border-slate-200 px-4 py-3 focus:border-indigo-500 focus:outline-none"
          />
          <div className="flex flex-col gap-3">
            <button onClick={addToCart} className="rounded-full bg-indigo-600 px-6 py-3 text-white hover:bg-indigo-700">
              Add to Cart
            </button>
            <button onClick={addToWishlist} className="rounded-full bg-slate-100 px-6 py-3 text-slate-900 hover:bg-slate-200">
              Add to Wishlist
            </button>
          </div>
        </div>
      </div>
      <div className="space-y-6 rounded-3xl bg-white p-6 shadow-sm lg:col-span-2">
        {relatedProducts.length > 0 && (
          <div>
            <h2 className="text-2xl font-semibold">Related products</h2>
            <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              {relatedProducts.map((item) => {
                const itemFallbackImage = 'https://placehold.co/600x600/f8fafc/94a3b8?text=Image+Unavailable';
                return (
                  <Link key={item._id} to={`/products/${item._id}`} className="rounded-3xl border border-slate-200 p-4 transition hover:-translate-y-1 hover:shadow-sm">
                    <img src={item.imageUrl || item.image || item.images?.[0] || itemFallbackImage} alt={item.name} className="h-36 w-full rounded-2xl object-cover" />
                    <p className="mt-3 text-sm font-semibold text-slate-900 line-clamp-1">{item.name}</p>
                    <p className="mt-1 text-xs text-slate-500">{item.brand}</p>
                    <p className="mt-2 text-sm font-semibold text-indigo-600">₹{Number(item.price || 0).toLocaleString('en-IN')}</p>
                  </Link>
                );
              })}
            </div>
          </div>
        )}
        <div>
          <h2 className="text-2xl font-semibold">Customer Reviews</h2>
          <p className="mt-2 text-sm text-slate-500">Average rating: {Number(product.rating || 0).toFixed(1)} / 5</p>
        </div>
        {product.reviews?.length === 0 ? (
          <p className="text-slate-600">No reviews yet. Be the first to share your experience.</p>
        ) : (
          <div className="space-y-4">
            {product.reviews?.map((review) => (
              <div key={review._id || review.user} className="rounded-3xl border border-slate-200 p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-slate-900">{review.name}</p>
                    {review.title && <p className="text-sm font-medium text-slate-700">{review.title}</p>}
                  </div>
                  <span className="text-indigo-600">{review.rating} ★</span>
                </div>
                <p className="mt-2 text-sm text-slate-600">{review.comment}</p>
                {review.verifiedPurchase && <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-emerald-600">Verified purchase</p>}
                <p className="mt-2 text-xs text-slate-400">{review.createdAt ? new Date(review.createdAt).toLocaleDateString() : 'Recently reviewed'}</p>
              </div>
            ))}
          </div>
        )}
        {user && user.token ? (
          <form onSubmit={submitReview} className="space-y-4 rounded-3xl border border-slate-200 p-4">
            <h3 className="text-xl font-semibold">Write a review</h3>
            <label className="block text-slate-700">
              Rating
              <select value={rating} onChange={(e) => setRating(Number(e.target.value))} className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3">
                {[5, 4, 3, 2, 1].map((value) => (
                  <option key={value} value={value}>{value} star{value !== 1 ? 's' : ''}</option>
                ))}
              </select>
            </label>
            <label className="block text-slate-700">
              Comment
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                rows="4"
                className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3"
                required
              />
            </label>
            <button type="submit" className="rounded-full bg-indigo-600 px-6 py-3 text-white hover:bg-indigo-700">
              Submit Review
            </button>
          </form>
        ) : (
          <p className="text-slate-600">Please log in to submit a review.</p>
        )}
      </div>
    </div>
  );
};

export default ProductDetailsPage;
