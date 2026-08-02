import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api.js';

const WishlistPage = () => {
  const navigate = useNavigate();
  const [wishlist, setWishlist] = useState([]);
  const [error, setError] = useState('');

  const fetchWishlist = async () => {
    try {
      const response = await api.get('/wishlist');
      setWishlist(response.data.wishlist);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load wishlist');
    }
  };

  useEffect(() => {
    fetchWishlist();
  }, []);

  const removeItem = async (id) => {
    try {
      const response = await api.delete(`/wishlist/${id}`);
      setWishlist(response.data.wishlist);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to remove item');
    }
  };

  const moveToCart = async (id) => {
    try {
      const response = await api.post(`/wishlist/${id}/move-to-cart`);
      setWishlist(response.data.wishlist);
      navigate('/cart');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to move item to cart');
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold">My Wishlist</h1>
      {error && <div className="rounded-2xl bg-red-100 p-4 text-red-700">{error}</div>}
      {wishlist.length === 0 ? (
        <div className="rounded-3xl bg-white p-8 shadow-sm text-slate-600">Your wishlist is empty.</div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {wishlist.map((product) => (
            <div key={product._id} className="rounded-3xl bg-white p-6 shadow-sm">
              <img src={product.images?.[0] || 'https://via.placeholder.com/400'} alt={product.name} className="h-48 w-full rounded-3xl object-cover" />
              <h2 className="mt-4 text-xl font-semibold text-slate-900">{product.name}</h2>
              <p className="mt-2 text-slate-500">₹{Number(product.price || 0).toLocaleString('en-IN')}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <button onClick={() => moveToCart(product._id)} className="rounded-full bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700">
                  Move to Cart
                </button>
                <button onClick={() => removeItem(product._id)} className="rounded-full bg-slate-100 px-4 py-2 text-slate-700 hover:bg-slate-200">
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default WishlistPage;
