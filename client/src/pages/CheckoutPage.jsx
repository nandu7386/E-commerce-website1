import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const CheckoutPage = () => {
  const navigate = useNavigate();
  const [shipping, setShipping] = useState({ street: '', city: '', state: '', zip: '', country: '' });
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState('');

  const paymentOptions = [
    { 
      id: 'cod', 
      label: 'Cash on Delivery', 
      icon: <svg className="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>
    },
    { 
      id: 'card', 
      label: 'Credit / Debit Card', 
      icon: <svg className="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"></path></svg>
    },
    { 
      id: 'upi', 
      label: 'UPI (Google Pay, PhonePe, Paytm)', 
      icon: <svg className="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z"></path></svg>
    },
    { 
      id: 'netbanking', 
      label: 'Net Banking', 
      icon: <svg className="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"></path></svg>
    },
    { 
      id: 'wallet', 
      label: 'Wallets', 
      icon: <svg className="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>
    }
  ];

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsProcessing(true);
    setError('');

    try {
      // Wait for 1.5 seconds to simulate processing
      await new Promise(resolve => setTimeout(resolve, 1500));

      // Call API to create order (simulated payment happens on backend)
      const { data } = await api.post('/orders', {
        shippingAddress: shipping,
        paymentMethod: paymentMethod
      });
      
      // Dispatch custom event to let Navbar know the cart is empty
      window.dispatchEvent(new Event('cartUpdated'));

      // Redirect to Order Success Page with the order data
      navigate('/order-success', { state: { order: data }, replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to place order. Please try again.');
      setIsProcessing(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div className="rounded-3xl bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-semibold">Checkout</h1>
        <form onSubmit={handleSubmit} className="mt-8 grid gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <input
              type="text"
              placeholder="Street"
              value={shipping.street}
              onChange={(e) => setShipping({ ...shipping, street: e.target.value })}
              required
              className="rounded-2xl border border-slate-200 px-4 py-3"
            />
            <input
              type="text"
              placeholder="City"
              value={shipping.city}
              onChange={(e) => setShipping({ ...shipping, city: e.target.value })}
              required
              className="rounded-2xl border border-slate-200 px-4 py-3"
            />
            <input
              type="text"
              placeholder="State"
              value={shipping.state}
              onChange={(e) => setShipping({ ...shipping, state: e.target.value })}
              required
              className="rounded-2xl border border-slate-200 px-4 py-3"
            />
            <input
              type="text"
              placeholder="Zip"
              value={shipping.zip}
              onChange={(e) => setShipping({ ...shipping, zip: e.target.value })}
              required
              className="rounded-2xl border border-slate-200 px-4 py-3"
            />
            <input
              type="text"
              placeholder="Country"
              value={shipping.country}
              onChange={(e) => setShipping({ ...shipping, country: e.target.value })}
              required
              className="rounded-2xl border border-slate-200 px-4 py-3"
            />
          </div>
          <div className="rounded-3xl border border-slate-200 p-6 space-y-4">
            <h2 className="text-xl font-semibold mb-4">Payment Method</h2>
            <div className="grid gap-3">
              {paymentOptions.map(option => (
                <label 
                  key={option.id} 
                  className={`flex items-center p-4 border rounded-2xl cursor-pointer transition duration-300 ${paymentMethod === option.id ? 'border-indigo-600 bg-indigo-50' : 'border-slate-200 hover:border-indigo-300 hover:bg-slate-50'}`}
                >
                  <input 
                    type="radio" 
                    name="paymentMethod" 
                    value={option.id} 
                    checked={paymentMethod === option.id} 
                    onChange={() => setPaymentMethod(option.id)} 
                    className="w-4 h-4 text-indigo-600 border-gray-300 focus:ring-indigo-600"
                  />
                  <div className="ml-4 flex items-center gap-3">
                    {option.icon}
                    <span className={`font-medium ${paymentMethod === option.id ? 'text-indigo-900' : 'text-slate-700'}`}>{option.label}</span>
                  </div>
                </label>
              ))}
            </div>
          </div>
          <button 
            type="submit" 
            disabled={isProcessing}
            className={`flex items-center justify-center rounded-full bg-indigo-600 px-6 py-3 text-white transition duration-300 ${isProcessing ? 'opacity-70 cursor-not-allowed' : 'hover:bg-indigo-700'}`}
          >
            {isProcessing ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Processing...
              </>
            ) : (
              'Place order'
            )}
          </button>
          {error && <div className="rounded-2xl bg-red-100 p-4 text-red-700">{error}</div>}
        </form>
      </div>
    </div>
  );
};

export default CheckoutPage;
