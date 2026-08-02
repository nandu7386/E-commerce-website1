import { useLocation, Link, Navigate } from 'react-router-dom';
import { useEffect, useState } from 'react';

const OrderSuccessPage = () => {
  const location = useLocation();
  const order = location.state?.order;
  const [show, setShow] = useState(false);

  useEffect(() => {
    // Trigger animations
    const timer = setTimeout(() => setShow(true), 100);
    return () => clearTimeout(timer);
  }, []);

  if (!order) {
    return <Navigate to="/products" replace />;
  }

  const { _id, createdAt, shippingAddress, paymentMethod, items, itemsPrice, shippingPrice, taxPrice, totalPrice } = order;
  
  // Format dates
  const orderDateObj = new Date(createdAt);
  const orderDate = orderDateObj.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const minDate = new Date(orderDateObj);
  minDate.setDate(minDate.getDate() + 3);
  const maxDate = new Date(orderDateObj);
  maxDate.setDate(maxDate.getDate() + 5);
  
  const formatDate = (date) => date.toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' });
  const estimatedDelivery = `${formatDate(minDate)} – ${formatDate(maxDate)}`;

  // Friendly Order Number
  const orderNumber = `ORD-${_id.substring(_id.length - 8).toUpperCase()}`;

  // Format currency
  const currency = (val) => `₹${Number(val || 0).toLocaleString('en-IN')}`;
  
  // Total Items
  const totalItemsCount = items ? items.reduce((acc, item) => acc + (item.quantity || 1), 0) : 0;

  // Payment Icons & Labels
  const getPaymentDetails = (method) => {
    switch(method) {
      case 'card':
        return { label: 'Credit / Debit Card', icon: '💳' };
      case 'upi':
        return { label: 'UPI', icon: '📱' };
      case 'netbanking':
        return { label: 'Net Banking', icon: '🏦' };
      case 'wallet':
        return { label: 'Wallet', icon: '👛' };
      case 'cod':
      default:
        return { label: 'Cash on Delivery', icon: '💵' };
    }
  };
  const paymentDetails = getPaymentDetails(paymentMethod);

  const handlePrintInvoice = () => {
    window.print();
  };

  return (
    <div className={`transition-all duration-700 ${show ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'} max-w-[850px] mx-auto py-12 px-4 sm:px-6`}>
      <div className="rounded-[20px] bg-white p-8 sm:p-12 shadow-[0_8px_30px_rgb(0,0,0,0.04)] text-center relative overflow-hidden">
        
        {/* Animated Background Blob Optional */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-32 bg-gradient-to-b from-green-50/50 to-transparent pointer-events-none rounded-t-[20px]"></div>

        {/* Success Header */}
        <div className="relative z-10 mb-10">
          <div className={`inline-flex items-center justify-center w-24 h-24 bg-green-100 rounded-full mb-6 transform transition-transform duration-700 delay-300 ${show ? 'scale-100 bounce' : 'scale-0'}`}>
            <svg className="w-12 h-12 text-green-500 animate-[drawCheck_0.5s_ease-out_0.8s_forwards] stroke-current" fill="none" viewBox="0 0 24 24" strokeWidth="3">
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" strokeDasharray="40" strokeDashoffset="40" className={show ? "animate-[dash_0.5s_ease-out_0.6s_forwards]" : ""}></path>
            </svg>
          </div>
          
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mb-3 tracking-tight">Your order has been placed successfully!</h1>
          <p className="text-xl font-medium text-slate-700 mb-2">Thank you for shopping with ShopEase.</p>
          <p className="text-slate-500 max-w-lg mx-auto">Your order has been confirmed. We'll notify you once it has been packed and shipped.</p>
        </div>
        
        {/* Order Information & Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left mb-10 relative z-10">
          
          {/* Order Info Card */}
          <div className="bg-slate-50 border border-slate-100 rounded-2xl p-6">
            <h2 className="text-lg font-bold text-slate-900 mb-5 border-b border-slate-200 pb-3">Order Information</h2>
            <div className="space-y-4">
              <div className="flex gap-3">
                <span className="text-xl">📦</span>
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-0.5">Order Number</p>
                  <p className="font-semibold text-slate-800">{orderNumber}</p>
                </div>
              </div>
              <div className="flex gap-3">
                <span className="text-xl">📅</span>
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-0.5">Order Date</p>
                  <p className="font-semibold text-slate-800">{orderDate}</p>
                </div>
              </div>
              <div className="flex gap-3">
                <span className="text-xl">{paymentDetails.icon}</span>
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-0.5">Payment Method</p>
                  <p className="font-semibold text-slate-800">{paymentDetails.label}</p>
                </div>
              </div>
              <div className="flex gap-3">
                <span className="text-xl">📍</span>
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-0.5">Delivery Address</p>
                  <p className="font-medium text-slate-800 leading-snug">
                    {shippingAddress.street}<br/>
                    {shippingAddress.city}, {shippingAddress.state} {shippingAddress.zip}<br/>
                    {shippingAddress.country}
                  </p>
                </div>
              </div>
              <div className="flex gap-3 pt-3 mt-1 border-t border-slate-200/60">
                <span className="text-xl">🚚</span>
                <div>
                  <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-0.5">Estimated Delivery</p>
                  <p className="font-bold text-green-700">{estimatedDelivery}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Order Summary Card */}
          <div className="bg-slate-50 border border-slate-100 rounded-2xl p-6">
            <h2 className="text-lg font-bold text-slate-900 mb-5 border-b border-slate-200 pb-3">Order Summary</h2>
            <div className="space-y-3">
              <div className="flex justify-between items-center text-slate-600 font-medium">
                <span>Items Purchased</span>
                <span className="text-slate-900 font-semibold">{totalItemsCount}</span>
              </div>
              <div className="flex justify-between items-center text-slate-600 font-medium">
                <span>Subtotal</span>
                <span className="text-slate-900 font-semibold">{currency(itemsPrice)}</span>
              </div>
              <div className="flex justify-between items-center text-slate-600 font-medium">
                <span>Shipping</span>
                <span className="text-green-600 font-semibold">{shippingPrice === 0 ? 'FREE' : currency(shippingPrice)}</span>
              </div>
              <div className="flex justify-between items-center text-slate-600 font-medium">
                <span>Tax</span>
                <span className="text-slate-900 font-semibold">{currency(taxPrice)}</span>
              </div>
              
              <div className="pt-4 mt-4 border-t border-slate-200/60">
                <div className="flex justify-between items-center">
                  <span className="text-base font-bold text-slate-900">Total Paid</span>
                  <span className="text-xl font-extrabold text-indigo-600">{currency(totalPrice)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Buttons */}
        <div className="flex flex-col sm:flex-row flex-wrap gap-4 justify-center items-center relative z-10 print:hidden">
          <Link 
            to="/products" 
            className="w-full sm:w-auto rounded-full bg-indigo-600 px-8 py-3.5 text-white font-semibold shadow hover:shadow-lg hover:bg-indigo-700 hover:-translate-y-0.5 transition-all duration-300"
          >
            Continue Shopping
          </Link>
          <Link 
            to="/orders" 
            className="w-full sm:w-auto rounded-full bg-slate-100 text-slate-700 px-8 py-3.5 font-semibold shadow hover:shadow-md hover:bg-slate-200 hover:-translate-y-0.5 transition-all duration-300"
          >
            View My Orders
          </Link>
          <button 
            onClick={handlePrintInvoice}
            className="w-full sm:w-auto rounded-full border-2 border-slate-200 bg-white px-8 py-3.5 text-slate-700 font-semibold hover:border-slate-300 hover:bg-slate-50 transition-all duration-300 flex items-center justify-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
            Download Invoice
          </button>
        </div>

        {/* Footer Support Links */}
        <div className="mt-12 pt-6 border-t border-slate-100 text-sm text-slate-500 flex flex-wrap justify-center gap-4 relative z-10 print:hidden">
          <span className="font-medium">Need help?</span>
          <Link to="#" className="text-indigo-600 hover:text-indigo-800 transition font-medium hover:underline">Contact Support</Link>
          <span className="text-slate-300">|</span>
          <Link to="#" className="text-indigo-600 hover:text-indigo-800 transition font-medium hover:underline">Returns & Refund Policy</Link>
        </div>

      </div>

      <style>{`
        @keyframes dash {
          to {
            stroke-dashoffset: 0;
          }
        }
      `}</style>
    </div>
  );
};

export default OrderSuccessPage;
