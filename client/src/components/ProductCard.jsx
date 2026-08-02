import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

const ProductCard = ({ product }) => {
  const fallbackImage = 'https://placehold.co/600x600/f8fafc/94a3b8?text=Image+Unavailable'; 
  const initialImage = product?.imageUrl || product?.image || product?.images?.[0] || fallbackImage;
  const [image, setImage] = useState(initialImage);
  useEffect(() => {
    setImage(initialImage);
  }, [initialImage]);
  const rating = Number(product?.rating || 0).toFixed(1);
  const reviewCount = Number(product?.numReviews || 0);
  const price = Number(product?.price || 0);
  const originalPrice = Number(product?.originalPrice || price || 0);
  const discount = product?.discountPercentage || Math.max(0, Math.round(((originalPrice - price) / originalPrice) * 100));
  const stockCount = Number(product?.stock ?? product?.countInStock ?? 0);
  const inStock = stockCount > 0;

  return (
    <div className="group block overflow-hidden rounded-[1.5rem] border border-slate-200 bg-white shadow-sm transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl relative flex flex-col h-full">
      <Link to={`/products/${product?._id}`} className="block relative h-64 overflow-hidden bg-slate-50">
        <img src={image} alt={product?.name || 'Product'} onError={() => setImage(fallbackImage)} className="h-full w-full object-contain p-4 mix-blend-multiply transition duration-500 group-hover:scale-110" />
        {discount > 0 && (
          <span className="absolute left-3 top-3 rounded-full bg-red-500 px-3 py-1 text-xs font-bold uppercase tracking-wider text-white shadow-md">
            {discount}% OFF
          </span>
        )}
      </Link>
      
      <button className="absolute right-3 top-3 rounded-full bg-white p-2.5 text-slate-400 shadow-md transition-all hover:scale-110 hover:text-red-500 z-10" aria-label="Add to wishlist">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
        </svg>
      </button>

      <div className="flex flex-col flex-grow p-5">
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{product?.brand || 'Brand'}</span>
          <div className="flex items-center gap-1 bg-amber-50 px-2 py-0.5 rounded text-xs font-bold text-amber-600">
            <span>★</span>
            <span>{rating}</span>
          </div>
        </div>
        
        <Link to={`/products/${product?._id}`} className="block">
          <h3 className="text-lg font-bold text-slate-800 line-clamp-2 leading-tight group-hover:text-indigo-600 transition-colors">{product?.name || 'Premium Product'}</h3>
        </Link>
        
        <div className="mt-auto pt-4">
          <div className="flex items-center gap-2 text-xs font-medium mb-3">
             <span className={inStock ? 'text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded' : 'text-rose-600 bg-rose-50 px-2 py-0.5 rounded'}>
               {inStock ? `In Stock (${stockCount})` : 'Out of Stock'}
             </span>
          </div>
          
          <div className="flex items-end gap-3">
            <p className="text-2xl font-extrabold text-slate-900">₹{Number(price).toLocaleString('en-IN')}</p>
            {originalPrice > price && (
              <p className="text-sm font-semibold text-slate-400 line-through mb-1">₹{Number(originalPrice).toLocaleString('en-IN')}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
