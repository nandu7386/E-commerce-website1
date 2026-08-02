import { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api.js';

const AuthContext = createContext(null);

const readStoredAuth = () => {
  try {
    const storedUser = localStorage.getItem('user');
    const storedToken = localStorage.getItem('token');
    return {
      user: storedUser ? JSON.parse(storedUser) : null,
      token: storedToken || null,
    };
  } catch {
    return { user: null, token: null };
  }
};

export const AuthProvider = ({ children }) => {
  const [{ user, token }, setAuthState] = useState(readStoredAuth);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      localStorage.setItem('user', JSON.stringify(user));
    } else {
      localStorage.removeItem('user');
    }
    if (token) {
      localStorage.setItem('token', token);
    } else {
      localStorage.removeItem('token');
    }
  }, [user, token]);

  useEffect(() => {
    const syncSession = async () => {
      if (!token) return;
      try {
        const response = await api.get('/auth/profile');
        setAuthState((current) => ({ ...current, user: { ...(current.user || {}), ...response.data, token } }));
      } catch (error) {
        setAuthState({ user: null, token: null });
      }
    };
    syncSession();
  }, [token]);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const response = await api.post('/auth/login', { email, password });
      const nextUser = { ...response.data, token: response.data.token };
      setAuthState({ user: nextUser, token: response.data.token });
      return nextUser;
    } finally {
      setLoading(false);
    }
  };

  const register = async (name, email, password, phone) => {
    setLoading(true);
    try {
      const response = await api.post('/auth/register', { name, email, password, phone });
      const nextUser = { ...response.data, token: response.data.token };
      setAuthState({ user: nextUser, token: response.data.token });
      return nextUser;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setAuthState({ user: null, token: null });
    localStorage.removeItem('user');
    localStorage.removeItem('token');
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, setUser: (nextUser) => setAuthState((current) => ({ ...current, user: nextUser })) }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
