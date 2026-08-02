import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import api from '../services/api.js';

const ProfilePage = () => {
  const { user, setUser } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [street, setStreet] = useState(user?.address?.street || '');
  const [city, setCity] = useState(user?.address?.city || '');
  const [state, setState] = useState(user?.address?.state || '');
  const [pincode, setPincode] = useState(user?.address?.pincode || user?.address?.zip || '');
  const [country, setCountry] = useState(user?.address?.country || '');
  const [avatar, setAvatar] = useState(user?.avatar || '');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setEmail(user.email || '');
      setPhone(user.phone || '');
      setStreet(user.address?.street || '');
      setCity(user.address?.city || '');
      setState(user.address?.state || '');
      setPincode(user.address?.pincode || user.address?.zip || '');
      setCountry(user.address?.country || '');
      setAvatar(user.avatar || '');
    }
  }, [user]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    try {
      const response = await api.put('/auth/profile', {
        name,
        email,
        phone,
        avatar,
        password: password || undefined,
        address: { street, city, state, pincode, country },
      });
      setUser({ ...(user || {}), ...response.data, token: response.data.token || user?.token });
      setMessage('Profile updated successfully');
      setPassword('');
    } catch (err) {
      setMessage(err.response?.data?.message || 'Unable to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl rounded-3xl bg-white p-8 shadow-sm">
      <h1 className="text-3xl font-semibold">My Profile</h1>
      {message && <div className="mt-4 rounded-2xl bg-green-100 p-4 text-green-700">{message}</div>}
      <form onSubmit={handleSubmit} className="mt-8 grid gap-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <input type="text" placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} className="rounded-2xl border border-slate-200 px-4 py-3" required />
          <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className="rounded-2xl border border-slate-200 px-4 py-3" required />
        </div>
        <input type="tel" placeholder="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} className="rounded-2xl border border-slate-200 px-4 py-3" required />
        <input type="url" placeholder="Avatar URL" value={avatar} onChange={(e) => setAvatar(e.target.value)} className="rounded-2xl border border-slate-200 px-4 py-3" />
        <input type="password" placeholder="New Password" value={password} onChange={(e) => setPassword(e.target.value)} className="rounded-2xl border border-slate-200 px-4 py-3" />
        <div className="grid gap-4 sm:grid-cols-2">
          <input type="text" placeholder="Street" value={street} onChange={(e) => setStreet(e.target.value)} className="rounded-2xl border border-slate-200 px-4 py-3" />
          <input type="text" placeholder="City" value={city} onChange={(e) => setCity(e.target.value)} className="rounded-2xl border border-slate-200 px-4 py-3" />
          <input type="text" placeholder="State" value={state} onChange={(e) => setState(e.target.value)} className="rounded-2xl border border-slate-200 px-4 py-3" />
          <input type="text" placeholder="Pincode" value={pincode} onChange={(e) => setPincode(e.target.value)} className="rounded-2xl border border-slate-200 px-4 py-3" />
          <input type="text" placeholder="Country" value={country} onChange={(e) => setCountry(e.target.value)} className="rounded-2xl border border-slate-200 px-4 py-3" />
        </div>
        <button type="submit" disabled={loading} className="rounded-full bg-indigo-600 px-6 py-3 text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-70">{loading ? 'Saving...' : 'Save changes'}</button>
      </form>
    </div>
  );
};

export default ProfilePage;
