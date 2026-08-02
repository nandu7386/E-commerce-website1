import { useAuth } from '../context/AuthContext.jsx';
import { Link } from 'react-router-dom';

const AccountPage = () => {
  const { user } = useAuth();

  const sections = [
    { title: 'Profile', description: 'Manage your personal details and address', to: '/profile' },
    { title: 'Orders', description: 'Track orders, returns, and invoices', to: '/orders' },
    { title: 'Wishlist', description: 'Keep products saved for later', to: '/wishlist' },
    { title: 'Saved Addresses', description: 'Store multiple shipping addresses', to: '/profile' },
    { title: 'Payment Methods', description: 'Manage preferred payment options', to: '/checkout' },
    { title: 'Recently Viewed', description: 'Pick up where you left off', to: '/products' },
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-[2rem] bg-gradient-to-r from-indigo-600 to-violet-500 p-8 text-white shadow-lg">
        <h1 className="text-3xl font-semibold">My Account</h1>
        <p className="mt-2 text-indigo-100">Welcome back, {user?.name || 'friend'}.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {sections.map((section) => (
          <Link key={section.title} to={section.to} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
            <h2 className="text-xl font-semibold text-slate-900">{section.title}</h2>
            <p className="mt-2 text-sm text-slate-600">{section.description}</p>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default AccountPage;
