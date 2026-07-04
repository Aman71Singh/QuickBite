import React, { createContext, useState, useEffect, useContext } from 'react';
import { AuthContext } from './AuthContext';
import api from '../utils/api';

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const { isAuthenticated } = useContext(AuthContext);
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);

  // Load cart on auth state change
  useEffect(() => {
    const fetchCart = async () => {
      if (isAuthenticated) {
        try {
          const res = await api.get('/cart');
          if (res.data.success) {
            setCartItems(res.data.data.items || []);
          }
        } catch (error) {
          console.error('Error fetching cart from DB:', error);
        }
      } else {
        // Load local cart
        const localCart = localStorage.getItem('cart');
        if (localCart) {
          setCartItems(JSON.parse(localCart));
        } else {
          setCartItems([]);
        }
      }
      setLoading(false);
    };

    fetchCart();
  }, [isAuthenticated]);

  // Sync cartItems changes to localStorage (for guest users)
  useEffect(() => {
    if (!isAuthenticated) {
      localStorage.setItem('cart', JSON.stringify(cartItems));
    }
  }, [cartItems, isAuthenticated]);

  // Check if items in cart are from a single restaurant
  const getCartRestaurant = () => {
    if (cartItems.length === 0) return null;
    const firstItem = cartItems[0].menuItem;
    // Handle both populated and unpopulated states
    return firstItem?.restaurant?._id || firstItem?.restaurant || null;
  };

  const getCartRestaurantName = () => {
    if (cartItems.length === 0) return '';
    return cartItems[0].menuItem?.restaurant?.name || 'Restaurant';
  };

  const addToCart = async (item, quantity = 1) => {
    const newRestaurantId = item.restaurant?._id || item.restaurant;

    // Enforce single restaurant checkout
    if (cartItems.length > 0) {
      const currentRestaurantId = getCartRestaurant();
      if (currentRestaurantId && currentRestaurantId !== newRestaurantId) {
        const confirmClear = window.confirm(
          `Your cart contains items from "${getCartRestaurantName()}". Would you like to clear your cart and add items from "${item.restaurant?.name || 'the new restaurant'}" instead?`
        );
        if (!confirmClear) return false;
        
        // Clear cart first
        if (isAuthenticated) {
          try {
            await api.delete('/cart');
          } catch (error) {
            console.error('Error clearing cart:', error);
          }
        }
        setCartItems([]);
      }
    }

    if (isAuthenticated) {
      try {
        const res = await api.post('/cart', { menuItemId: item._id, quantity });
        if (res.data.success) {
          setCartItems(res.data.data.items);
          return true;
        }
      } catch (error) {
        console.error('Error adding to DB cart:', error);
      }
    }

    // Guest cart fallback / state update
    setCartItems((prevItems) => {
      const idx = prevItems.findIndex(i => i.menuItem._id === item._id);
      if (idx > -1) {
        const updated = [...prevItems];
        updated[idx].quantity += quantity;
        return updated;
      } else {
        return [...prevItems, { menuItem: item, quantity }];
      }
    });
    return true;
  };

  const updateQuantity = async (menuItemId, quantity) => {
    if (isAuthenticated) {
      try {
        const res = await api.put('/cart', { menuItemId, quantity });
        if (res.data.success) {
          setCartItems(res.data.data.items);
          return;
        }
      } catch (error) {
        console.error('Error updating DB cart quantity:', error);
      }
    }

    setCartItems((prevItems) => {
      if (quantity <= 0) {
        return prevItems.filter(i => i.menuItem._id !== menuItemId);
      }
      return prevItems.map((i) =>
        i.menuItem._id === menuItemId ? { ...i, quantity } : i
      );
    });
  };

  const removeFromCart = async (menuItemId) => {
    if (isAuthenticated) {
      try {
        const res = await api.delete(`/cart/${menuItemId}`);
        if (res.data.success) {
          setCartItems(res.data.data.items);
          return;
        }
      } catch (error) {
        console.error('Error removing item from DB cart:', error);
      }
    }

    setCartItems((prevItems) => prevItems.filter(i => i.menuItem._id !== menuItemId));
  };

  const clearCart = async () => {
    if (isAuthenticated) {
      try {
        await api.delete('/cart');
      } catch (error) {
        console.error('Error clearing DB cart:', error);
      }
    }
    setCartItems([]);
    if (!isAuthenticated) {
      localStorage.removeItem('cart');
    }
  };

  // Helper values
  const totalItemsCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cartItems.reduce((sum, item) => sum + (item.menuItem?.price || 0) * item.quantity, 0);
  const deliveryCharge = subtotal > 0 ? (subtotal > 30 ? 0 : 3.99) : 0; // free delivery over $30
  const grandTotal = subtotal + deliveryCharge;

  return (
    <CartContext.Provider
      value={{
        cartItems,
        loading,
        totalItemsCount,
        subtotal,
        deliveryCharge,
        grandTotal,
        restaurantId: getCartRestaurant(),
        restaurantName: getCartRestaurantName(),
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
