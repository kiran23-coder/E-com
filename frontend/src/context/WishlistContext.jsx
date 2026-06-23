import React, { createContext, useState, useEffect, useContext } from 'react';
import { AuthContext } from './AuthContext';

export const WishlistContext = createContext();

export const WishlistProvider = ({ children }) => {
  const { user } = useContext(AuthContext);
  const [wishlistItems, setWishlistItems] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchWishlist = async () => {
      if (user && user.token) {
        setLoading(true);
        try {
          const response = await fetch('/api/wishlist', {
            headers: { Authorization: `Bearer ${user.token}` }
          });
          if (response.ok) {
            const data = await response.json();
            setWishlistItems(data.products || []);
          }
        } catch (err) {
          console.error('Error fetching wishlist:', err);
        } finally {
          setLoading(false);
        }
      } else {
        const localWish = localStorage.getItem('guestWishlist');
        if (localWish) {
          setWishlistItems(JSON.parse(localWish));
        } else {
          setWishlistItems([]);
        }
        setLoading(false);
      }
    };

    fetchWishlist();
  }, [user]);

  useEffect(() => {
    if (!user) {
      localStorage.setItem('guestWishlist', JSON.stringify(wishlistItems));
    }
  }, [wishlistItems, user]);

  const addToWishlist = async (product) => {
    if (user && user.token) {
      try {
        const response = await fetch('/api/wishlist', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${user.token}`
          },
          body: JSON.stringify({ productId: product._id })
        });
        if (response.ok) {
          const data = await response.json();
          setWishlistItems(data.products);
        }
      } catch (err) {
        console.error(err);
      }
    } else {
      setWishlistItems((prev) => {
        if (prev.some((item) => item._id === product._id)) return prev;
        return [...prev, product];
      });
    }
  };

  const removeFromWishlist = async (productId) => {
    if (user && user.token) {
      try {
        const response = await fetch(`/api/wishlist/${productId}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${user.token}` }
        });
        if (response.ok) {
          const data = await response.json();
          setWishlistItems(data.products);
        }
      } catch (err) {
        console.error(err);
      }
    } else {
      setWishlistItems((prev) => prev.filter((item) => item._id !== productId));
    }
  };

  const isInWishlist = (productId) => {
    return wishlistItems.some((item) => item._id === productId);
  };

  return (
    <WishlistContext.Provider
      value={{
        wishlistItems,
        loading,
        addToWishlist,
        removeFromWishlist,
        isInWishlist
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
};
