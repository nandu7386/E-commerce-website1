import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const Layout = ({ children }) => {
  const { user, logout } = useAuth();
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="container mx-auto flex flex-wrap items-center justify-between gap-4 px-4 py-4">
          <Link to="/" className="text-xl font-bold text-slate-900">
            ShopEase
          </Link>
          <div className="flex flex-1 items-center justify-end gap-3">
            <input
              type="search"
              placeholder="Search products"
              className="hidden w-72 rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm md:block"
            />
            <nav className="flex flex-wrap items-center gap-4 text-sm font-medium text-slate-600">
              <NavLink to="/products" className="transition hover:text-slate-900">
                Products
              </NavLink>
              <NavLink to="/cart" className="transition hover:text-slate-900">
                Cart
              </NavLink>
              <NavLink to="/wishlist" className="transition hover:text-slate-900">
                Wishlist
              </NavLink>
              {user && user.token ? (
                <>
                  <NavLink to="/account" className="transition hover:text-slate-900">
                    Account
                  </NavLink>
                  <NavLink to="/orders" className="transition hover:text-slate-900">
                    Orders
                  </NavLink>
                  <NavLink to="/profile" className="transition hover:text-slate-900">
                    Profile
                  </NavLink>
                  {user.role === 'admin' && (
                    <NavLink to="/admin" className="transition hover:text-slate-900">
                      Admin
                    </NavLink>
                  )}
                  <button onClick={logout} className="transition hover:text-slate-900">
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <NavLink to="/login" className="transition hover:text-slate-900">
                    Login
                  </NavLink>
                  <NavLink to="/register" className="transition hover:text-slate-900">
                    Register
                  </NavLink>
                </>
              )}
            </nav>
          </div>
        </div>
      </header>
      <main className="container mx-auto flex-1 px-4 py-8">{children}</main>
      <footer className="bg-slate-900 py-6 text-slate-200">
        <div className="container mx-auto px-4 text-center">
          <p>© 2026 ShopEase. Built with MERN stack for internship-ready portfolio projects.</p>
        </div>
      </footer>
    </div>
  );
};

export default Layout;
