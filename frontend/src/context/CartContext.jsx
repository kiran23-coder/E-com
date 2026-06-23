import React, { createContext, useState, useEffect, useContext } from 'react';
import { AuthContext } from './AuthContext';

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const { user } = useContext(AuthContext);
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [coupon, setCoupon] = useState(null);
  const [couponError, setCouponError] = useState(null);

  useEffect(() => {
    const fetchCart = async () => {
      if (user && user.token) {
        setLoading(true);
        try {
          const response = await fetch('/api/cart', {
            headers: { Authorization: `Bearer ${user.token}` }
          });
          if (response.ok) {
            const data = await response.json();
            setCartItems(data.items || []);
          }
        } catch (err) {
          console.error('Error fetching cart from DB:', err);
        } finally {
          setLoading(false);
        }
      } else {
        const localCart = localStorage.getItem('guestCart');
        if (localCart) {
          setCartItems(JSON.parse(localCart));
        } else {
          setCartItems([]);
        }
        setLoading(false);
      }
    };

    fetchCart();
    setCoupon(null);
    setCouponError(null);
  }, [user]);

  useEffect(() => {
    if (!user) {
      localStorage.setItem('guestCart', JSON.stringify(cartItems));
    }
  }, [cartItems, user]);

  const mergeCart = async (token) => {
    const localCart = localStorage.getItem('guestCart');
    if (localCart) {
      const items = JSON.parse(localCart);
      if (items.length > 0) {
        try {
          for (const item of items) {
            await fetch('/api/cart', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`
              },
              body: JSON.stringify({
                productId: item.product._id || item.product,
                quantity: item.quantity,
                variant: item.variant
              })
            });
          }
          localStorage.removeItem('guestCart');
        } catch (err) {
          console.error('Error merging carts:', err);
        }
      }
    }
  };

  const addToCart = async (product, quantity = 1, variant = null) => {
    if (user && user.token) {
      try {
        const response = await fetch('/api/cart', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${user.token}`
          },
          body: JSON.stringify({ productId: product._id, quantity, variant })
        });
        if (response.ok) {
          const data = await response.json();
          setCartItems(data.items);
        }
      } catch (err) {
        console.error(err);
      }
    } else {
      setCartItems((prevItems) => {
        const itemIndex = prevItems.findIndex((item) => {
          const isSameProduct = (item.product._id || item.product) === product._id;
          const isSameVariant = !variant || (
            (!item.variant && !variant) ||
            (item.variant && variant && item.variant.size === variant.size && item.variant.color === variant.color)
          );
          return isSameProduct && isSameVariant;
        });

        if (itemIndex > -1) {
          const updated = [...prevItems];
          updated[itemIndex].quantity += quantity;
          return updated;
        } else {
          return [...prevItems, { product, quantity, variant }];
        }
      });
    }
  };

  const updateCartQty = async (productId, quantity, variant = null) => {
    if (user && user.token) {
      try {
        const response = await fetch('/api/cart', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${user.token}`
          },
          body: JSON.stringify({ productId, quantity, variant })
        });
        if (response.ok) {
          const data = await response.json();
          setCartItems(data.items);
        }
      } catch (err) {
        console.error(err);
      }
    } else {
      setCartItems((prevItems) =>
        prevItems.map((item) => {
          const isSameProduct = (item.product._id || item.product) === productId;
          const isSameVariant = !variant || (
            (!item.variant && !variant) ||
            (item.variant && variant && item.variant.size === variant.size && item.variant.color === variant.color)
          );
          return isSameProduct && isSameVariant ? { ...item, quantity } : item;
        })
      );
    }
  };

  const removeFromCart = async (productId, variant = null) => {
    if (user && user.token) {
      try {
        let url = `/api/cart/${productId}`;
        if (variant) {
          const params = new URLSearchParams();
          if (variant.size) params.append('size', variant.size);
          if (variant.color) params.append('color', variant.color);
          url += `?${params.toString()}`;
        }
        const response = await fetch(url, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${user.token}` }
        });
        if (response.ok) {
          const data = await response.json();
          setCartItems(data.items);
        }
      } catch (err) {
        console.error(err);
      }
    } else {
      setCartItems((prevItems) =>
        prevItems.filter((item) => {
          const isSameProduct = (item.product._id || item.product) === productId;
          if (!isSameProduct) return true;
          if (variant) {
            const sizeMatch = !variant.size || (item.variant && item.variant.size === variant.size);
            const colorMatch = !variant.color || (item.variant && item.variant.color === variant.color);
            return !(sizeMatch && colorMatch);
          }
          return false;
        })
      );
    }
  };

  const applyCouponCode = async (code) => {
    setCouponError(null);
    if (!user) {
      setCouponError('Please login to apply coupons');
      return;
    }

    try {
      const response = await fetch('/api/coupons/validate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user.token}`
        },
        body: JSON.stringify({ code, cartTotal: getItemsPrice() })
      });
      const data = await response.json();
      if (!response.ok) {
        setCouponError(data.message || 'Invalid coupon');
        setCoupon(null);
        return;
      }
      setCoupon(data);
    } catch (err) {
      setCouponError(err.message);
      setCoupon(null);
    }
  };

  const getItemsCount = () => {
    return cartItems.reduce((acc, item) => acc + item.quantity, 0);
  };

  const getItemsPrice = () => {
    return cartItems.reduce((acc, item) => {
      const price = item.product.discountPrice || item.product.price || 0;
      return acc + price * item.quantity;
    }, 0);
  };

  const getShippingPrice = () => {
    const itemsPrice = getItemsPrice();
    if (itemsPrice === 0) return 0;
    return itemsPrice > 100 ? 0 : 10;
  };

  const getTaxPrice = () => {
    return Number((0.08 * getItemsPrice()).toFixed(2));
  };

  const getDiscountPrice = () => {
    if (!coupon) return 0;
    return coupon.discountCalculated || 0;
  };

  const getTotalPrice = () => {
    const total = getItemsPrice() + getShippingPrice() + getTaxPrice() - getDiscountPrice();
    return Number(Math.max(0, total).toFixed(2));
  };

  const clearCart = async () => {
    setCartItems([]);
    setCoupon(null);
    setCouponError(null);
  };

  return (
    <CartContext.Provider
      value={{
        cartItems,
        loading,
        coupon,
        couponError,
        mergeCart,
        addToCart,
        updateCartQty,
        removeFromCart,
        applyCouponCode,
        clearCart,
        getItemsCount,
        getItemsPrice,
        getShippingPrice,
        getTaxPrice,
        getDiscountPrice,
        getTotalPrice,
        setCoupon,
        setCouponError
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
