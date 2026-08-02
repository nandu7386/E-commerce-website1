import { useEffect, useState } from 'react';
import api from '../services/api.js';
import ProductCard from '../components/ProductCard.jsx';
import { toast } from 'react-hot-toast';

const ProductListingPage = () => {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('latest');
  const [category, setCategory] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(false);

  const [categoryOptions, setCategoryOptions] = useState([]);

  useEffect(() => {
    const fetchFilters = async () => {
      try {
        const catsRes = await api.get('/products/categories');
        setCategoryOptions(catsRes.data || []);
      } catch (err) {
        console.error('Error fetching filters', err);
      }
    };
    fetchFilters();
  }, []);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const response = await api.get('/products', {
        params: { keyword: search, sort, category, minPrice, maxPrice, pageNumber: page, pageSize: 12 },
      });
      const payload = response?.data || {};
      const fetchedProducts = Array.isArray(payload.products) ? payload.products : Array.isArray(payload) ? payload : [];
      setProducts(fetchedProducts);
      setPages(Number(payload.pages) || 1);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to fetch products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [search, sort, category, minPrice, maxPrice, page]);

  return (
    <div className="space-y-8">
      <div className="rounded-3xl bg-white p-6 shadow-sm">
        <div className="grid gap-4 lg:grid-cols-6">
          <input
            type="search"
            placeholder="Search products"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="col-span-2 rounded-2xl border border-slate-200 px-4 py-3 focus:border-indigo-500 focus:outline-none"
          />
          <select value={category} onChange={(e) => { setCategory(e.target.value); setPage(1); }} className="rounded-2xl border border-slate-200 px-4 py-3 focus:border-indigo-500 focus:outline-none">
            <option value="">All categories</option>
            {categoryOptions.map((option) => (
              <option key={option} value={option}>{option}</option>
            ))}
          </select>
          <input
            type="number"
            placeholder="Min Price"
            min="0"
            value={minPrice}
            onChange={(e) => { setMinPrice(e.target.value); setPage(1); }}
            className="rounded-2xl border border-slate-200 px-4 py-3 focus:border-indigo-500 focus:outline-none"
          />
          <input
            type="number"
            placeholder="Max Price"
            min="0"
            value={maxPrice}
            onChange={(e) => { setMaxPrice(e.target.value); setPage(1); }}
            className="rounded-2xl border border-slate-200 px-4 py-3 focus:border-indigo-500 focus:outline-none"
          />
          <select value={sort} onChange={(e) => { setSort(e.target.value); setPage(1); }} className="rounded-2xl border border-slate-200 px-4 py-3 focus:border-indigo-500 focus:outline-none">
            <option value="latest">Latest</option>
            <option value="priceLowToHigh">Price: Low to High</option>
            <option value="priceHighToLow">Price: High to Low</option>
            <option value="highestRated">Highest Rated</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="h-12 w-12 animate-spin rounded-full border-b-2 border-indigo-600"></div>
        </div>
      ) : products.length === 0 ? (
        <div className="rounded-3xl bg-white py-20 text-center shadow-sm">
          <h2 className="text-2xl font-semibold text-slate-800">No products found</h2>
          <p className="mt-2 text-slate-500">Try adjusting your search or filters.</p>
        </div>
      ) : (
        <>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>

          {pages > 1 && (
            <div className="mt-8 flex items-center justify-center space-x-2">
              {[...Array(pages).keys()].map((p) => (
                <button
                  key={p + 1}
                  onClick={() => setPage(p + 1)}
                  className={`rounded-xl px-4 py-2 font-medium transition-colors ${
                    page === p + 1 ? 'bg-indigo-600 text-white' : 'bg-white text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {p + 1}
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default ProductListingPage;
