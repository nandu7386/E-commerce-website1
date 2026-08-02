import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api.js';

const currency = (value) => `₹${Number(value || 0).toLocaleString('en-IN')}`;

const CartPage = () => {
  const navigate = useNavigate();
  const [cart, setCart] = useState({ items: [] });
  const [error, setError] = useState('');

  const fetchCart = async () => {
    try {
      const response = await api.get('/cart');
      setCart(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load cart');
    }
  };

  useEffect(() => {
    fetchCart();
  }, []);

  const handleRemove = async (id) => {
    try {
      const response = await api.delete(`/cart/${id}`);
      setCart(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to remove item');
    }
  };

  const handleQuantity = async (id, quantity) => {
    try {
      const response = await api.put('/cart/update', { productId: id, quantity });
      setCart(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to update quantity');
    }
  };

  const subtotal = cart.items.reduce((sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 0), 0);

  return (
    <div className="grid gap-8 lg:grid-cols-[2fr_1fr]">
      <div className="rounded-3xl bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-semibold">Shopping Cart</h1>
        {cart.items.length === 0 ? (
          <div className="mt-6 text-slate-600">
            Your cart is empty. <Link to="/products" className="text-indigo-600">Shop now</Link>
          </div>
        ) : (
          <div className="mt-6 space-y-6">
            {cart.items.map((item) => (
              <div key={item.product} className="flex flex-col gap-4 rounded-3xl border border-slate-200 p-4 md:flex-row md:items-center md:justify-between">
                <div className="flex items-center gap-4">
                  <img src={item.image || 'https://via.placeholder.com/100'} alt={item.name} className="h-24 w-24 rounded-3xl object-cover" />
                  <div>
                    <h2 className="text-lg font-semibold text-slate-900">{item.name}</h2>
                    <p className="text-slate-500">{currency(item.price)}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <input
                    type="number"
                    min="1"
                    value={item.quantity}
                    onChange={(e) => handleQuantity(item.product, Number(e.target.value))}
                    className="w-20 rounded-2xl border border-slate-200 px-3 py-2"
                  />
                  <button onClick={() => handleRemove(item.product)} className="rounded-full bg-red-100 px-4 py-2 text-red-700">
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
        {error && <div className="mt-6 rounded-2xl bg-red-100 p-4 text-red-700">{error}</div>}
      </div>
      <div className="rounded-3xl bg-white p-6 shadow-sm">
        <h2 className="text-xl font-semibold">Order Summary</h2>
        <div className="mt-4 space-y-3">
          <div className="flex justify-between text-slate-600">Subtotal</div>
          <div className="flex justify-between text-xl font-bold text-slate-900">{currency(subtotal)}</div>
        </div>
        <button onClick={() => navigate('/checkout')} className="mt-8 w-full rounded-full bg-indigo-600 px-6 py-3 text-white hover:bg-indigo-700">
          Proceed to Checkout
        </button>
      </div>
    </div>
  );
};

export default CartPage;
