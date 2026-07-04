import React, { createContext, useState, useEffect } from 'react';
import api from '../utils/api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadUser = async () => {
      if (token) {
        try {
          const res = await api.get('/auth/me');
          if (res.data.success) {
            setUser(res.data.user);
          } else {
            handleLogout();
          }
        } catch (error) {
          console.error('Session load error:', error);
          handleLogout();
        }
      }
      setLoading(false);
    };

    loadUser();
  }, [token]);

  const handleLogin = async (email, password) => {
    try {
      const res = await api.post('/auth/login', { email, password });
      if (res.data.success) {
        localStorage.setItem('token', res.data.token);
        setToken(res.data.token);
        setUser(res.data.user);
        return { success: true };
      }
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Login failed. Please check credentials.',
      };
    }
  };

  const handleRegister = async (name, email, password, phone, role = 'user') => {
    try {
      const res = await api.post('/auth/register', { name, email, password, phone, role });
      if (res.data.success) {
        localStorage.setItem('token', res.data.token);
        setToken(res.data.token);
        setUser(res.data.user);
        return { success: true };
      }
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Registration failed. Try again.',
      };
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  };

  const updateProfile = async (name, phone) => {
    try {
      const res = await api.put('/auth/profile', { name, phone });
      if (res.data.success) {
        setUser(prev => ({ ...prev, ...res.data.user }));
        return { success: true };
      }
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to update profile.',
      };
    }
  };

  const addAddress = async (address) => {
    try {
      const res = await api.post('/auth/address', address);
      if (res.data.success) {
        setUser(prev => ({ ...prev, addresses: res.data.addresses }));
        return { success: true };
      }
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to add address.',
      };
    }
  };

  const removeAddress = async (addressId) => {
    try {
      const res = await api.delete(`/auth/address/${addressId}`);
      if (res.data.success) {
        setUser(prev => ({ ...prev, addresses: res.data.addresses }));
        return { success: true };
      }
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to delete address.',
      };
    }
  };

  const toggleFavorite = async (restaurantId) => {
    try {
      const res = await api.post(`/auth/favorites/${restaurantId}`);
      if (res.data.success) {
        setUser(prev => ({ ...prev, favorites: res.data.favorites }));
        return { success: true };
      }
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to toggle favorite.',
      };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: !!user,
        login: handleLogin,
        register: handleRegister,
        logout: handleLogout,
        updateProfile,
        addAddress,
        removeAddress,
        toggleFavorite,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
