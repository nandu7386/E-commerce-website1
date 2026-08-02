import { useState } from 'react';
import api from '../services/api.js';
import { toast } from 'react-hot-toast';

const CreateProductPage = () => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState('');
  const [brand, setBrand] = useState('');
  const [stock, setStock] = useState('');
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append('name', name);
      formData.append('description', description);
      formData.append('price', price);
      formData.append('category', category);
      formData.append('brand', brand);
      formData.append('countInStock', stock);
      formData.append('stock', stock);
      images.forEach((file) => formData.append('images', file));
      await api.post('/products', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Product created successfully');
      setName('');
      setDescription('');
      setPrice('');
      setCategory('');
      setBrand('');
      setStock('');
      setImages([]);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to create product');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl rounded-3xl bg-white p-8 shadow-sm">
      <h1 className="text-3xl font-semibold">Create Product</h1>
      <form onSubmit={handleSubmit} className="mt-8 grid gap-4">
        <input type="text" placeholder="Product name" value={name} onChange={(e) => setName(e.target.value)} className="rounded-2xl border border-slate-200 px-4 py-3 focus:border-indigo-500 focus:outline-none" required />
        <textarea placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} className="rounded-2xl border border-slate-200 px-4 py-3 focus:border-indigo-500 focus:outline-none" rows="4" required />
        <div className="grid gap-4 sm:grid-cols-2">
          <input type="number" placeholder="Price" min="0" value={price} onChange={(e) => setPrice(e.target.value)} className="rounded-2xl border border-slate-200 px-4 py-3 focus:border-indigo-500 focus:outline-none" required />
          <input type="number" placeholder="Stock" min="0" value={stock} onChange={(e) => setStock(e.target.value)} className="rounded-2xl border border-slate-200 px-4 py-3 focus:border-indigo-500 focus:outline-none" required />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <input type="text" placeholder="Category" value={category} onChange={(e) => setCategory(e.target.value)} className="rounded-2xl border border-slate-200 px-4 py-3 focus:border-indigo-500 focus:outline-none" required />
          <input type="text" placeholder="Brand" value={brand} onChange={(e) => setBrand(e.target.value)} className="rounded-2xl border border-slate-200 px-4 py-3 focus:border-indigo-500 focus:outline-none" required />
        </div>
        <label className="block rounded-2xl border border-slate-200 p-4">
          <span className="text-slate-700">Product images</span>
          <input type="file" multiple accept="image/*" onChange={(e) => setImages(Array.from(e.target.files))} className="mt-2" />
        </label>
        <button type="submit" disabled={loading} className="rounded-full bg-indigo-600 px-6 py-3 text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-70">
          {loading ? 'Creating product...' : 'Create product'}
        </button>
      </form>
    </div>
  );
};

export default CreateProductPage;
