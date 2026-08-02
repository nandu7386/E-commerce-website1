import { useEffect, useState } from 'react';
import api from '../services/api.js';
import { toast } from 'react-hot-toast';

const currency = (value) => `₹${Number(value || 0).toLocaleString('en-IN')}`;

const OrderHistoryPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const response = await api.get('/orders/my-orders');
      setOrders(response.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to load orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const getStatusBadgeColor = (status) => {
    switch(status) {
      case 'Delivered': return 'bg-green-100 text-green-700 border-green-200';
      case 'Shipped': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'Processing': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      default: return 'bg-slate-100 text-slate-700 border-slate-200'; // Pending
    }
  };

  if (loading && orders.length === 0) {
    return (
      <div className="flex justify-center items-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold text-slate-900">Order History</h1>
      {orders.length === 0 ? (
        <div className="rounded-3xl bg-white p-10 text-center shadow-sm">
          <p className="text-lg text-slate-500">You haven't placed any orders yet.</p>
        </div>
      ) : (
        <div className="grid gap-6">
          {orders.map((order) => (
            <div key={order._id} className="rounded-3xl bg-white p-6 shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                <div>
                  <p className="text-sm font-medium text-slate-500">Order ID</p>
                  <p className="font-semibold text-slate-900">{order._id}</p>
                </div>
                <span className={`inline-block rounded-full border px-4 py-1.5 text-sm font-semibold tracking-wide ${getStatusBadgeColor(order.status)}`}>
                  {order.status}
                </span>
              </div>
              <div className="mt-4 grid gap-6 sm:grid-cols-3">
                <div>
                  <p className="text-sm text-slate-500">Total Amount</p>
                  <p className="font-semibold text-slate-900">{currency(order.totalPrice)}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-500">Payment Status</p>
                  <p className="font-semibold text-slate-900">{order.paymentStatus || (order.isPaid ? 'Paid' : 'Pending')}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-500">Transaction ID</p>
                  <p className="font-semibold text-slate-900 truncate" title={order.paymentResult?.transactionId}>
                    {order.paymentResult?.transactionId || 'N/A'}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default OrderHistoryPage;
