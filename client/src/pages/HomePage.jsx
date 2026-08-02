import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import CategoryShowcase from '../components/CategoryShowcase';
import ProductCard from '../components/ProductCard';
import api from '../services/api.js';

const heroHighlights = [
  { name: 'Trusted delivery', description: 'Fast dispatch, secure packaging, and real-time tracking.' },
  { name: 'Curated picks', description: 'Hand-picked favorites across electronics, fashion, and home.' },
  { name: 'Flexible payments', description: 'UPI, cards, EMI, COD, and wallet-friendly checkout flows.' },
];

const HomePage = () => {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [latestProducts, setLatestProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        const [featuredResponse, latestResponse, categoriesResponse] = await Promise.all([
          api.get('/products', { params: { featured: true, pageSize: 4, sort: 'latest' } }),
          api.get('/products', { params: { pageSize: 4, sort: 'latest' } }),
          api.get('/products/categories')
        ]);
        setFeaturedProducts(Array.isArray(featuredResponse.data.products) ? featuredResponse.data.products : []);
        setLatestProducts(Array.isArray(latestResponse.data.products) ? latestResponse.data.products : []);
        
        const cats = Array.isArray(categoriesResponse.data) ? categoriesResponse.data : [];
        setCategories(cats);
      } catch (error) {
        console.error('Unable to load home data', error);
      } finally {
        setLoadingProducts(false);
      }
    };

    fetchHomeData();
  }, []);

  // Map dummy categories dynamically to showcases. 
  // We'll chunk them into groups of 3 for display.
  const categoryGroups = [];
  if (categories.length > 0) {
    for (let i = 0; i < categories.length; i += 3) {
      const chunk = categories.slice(i, i + 3);
      categoryGroups.push({
        title: i === 0 ? 'Popular Categories' : i === 3 ? 'Style & Living' : 'Explore More',
        accent: i % 2 === 0 ? 'text-indigo-600' : 'text-rose-600',
        items: chunk.map(cat => ({
          name: cat.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
          description: `Shop our latest ${cat.replace(/-/g, ' ')} collections.`
        }))
      });
    }
  }

  return (
    <div className="space-y-10">
      <section className="overflow-hidden rounded-[2rem] bg-gradient-to-br from-indigo-600 via-violet-600 to-blue-500 p-8 text-white shadow-xl sm:p-10">
        <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-indigo-100">ShopEase</p>
            <h1 className="mt-6 text-4xl font-bold sm:text-5xl">Premium shopping, built for modern India.</h1>
            <p className="mt-6 text-lg text-indigo-100/90">
              Discover a polished MERN e-commerce experience with smart search, trusted reviews, secure checkout, and a complete admin dashboard.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link to="/products" className="inline-flex rounded-full bg-white px-8 py-4 font-semibold text-indigo-700 shadow-lg transition hover:bg-slate-100">
                Browse Products
              </Link>
              <Link to="/admin" className="inline-flex rounded-full border border-white/50 px-8 py-4 font-semibold text-white transition hover:bg-white/10">
                Open Admin Panel
              </Link>
            </div>
          </div>
          <div className="grid gap-4">
            {heroHighlights.map((item) => (
              <div key={item.name} className="rounded-3xl bg-white/10 p-8 backdrop-blur shadow-xl">
                <h2 className="text-2xl font-semibold">{item.name}</h2>
                <p className="mt-4 text-slate-100">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-3xl bg-white p-6 shadow-sm">
          <h3 className="text-xl font-semibold">Featured Products</h3>
          <p className="mt-3 text-slate-600">Browse trending electronics, fashion, home essentials, and more in one place.</p>
        </div>
        <div className="rounded-3xl bg-white p-6 shadow-sm">
          <h3 className="text-xl font-semibold">Easy Management</h3>
          <p className="mt-3 text-slate-600">Admin tools for catalog updates, orders, and user oversight are included.</p>
        </div>
        <div className="rounded-3xl bg-white p-6 shadow-sm">
          <h3 className="text-xl font-semibold">Fast Delivery</h3>
          <p className="mt-3 text-slate-600">Users can track orders and review purchases with a polished storefront experience.</p>
        </div>
      </section>

      <section className="rounded-[2rem] bg-white p-6 shadow-sm">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-indigo-600">Featured Picks</p>
            <h3 className="mt-2 text-2xl font-semibold text-slate-900">Trending items curated for you</h3>
          </div>
        </div>
        {loadingProducts ? (
          <p className="text-slate-500">Loading featured products...</p>
        ) : featuredProducts.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {featuredProducts.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        ) : (
          <p className="text-slate-500">No featured products are available right now.</p>
        )}
      </section>

      <section className="rounded-[2rem] bg-white p-6 shadow-sm">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-rose-600">Latest Arrivals</p>
            <h3 className="mt-2 text-2xl font-semibold text-slate-900">Fresh products added recently</h3>
          </div>
        </div>
        {loadingProducts ? (
          <p className="text-slate-500">Loading latest products...</p>
        ) : latestProducts.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {latestProducts.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        ) : (
          <p className="text-slate-500">No latest products are available right now.</p>
        )}
      </section>

      <div className="space-y-6">
        {categoryGroups.slice(0, 4).map((group) => (
          <CategoryShowcase key={group.title + group.items[0]?.name} title={group.title} items={group.items} accent={group.accent} />
        ))}
      </div>
    </div>
  );
};

export default HomePage;
