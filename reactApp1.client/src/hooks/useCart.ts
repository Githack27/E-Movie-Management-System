import { useState, useEffect, useCallback } from 'react';
import { cartService, type Cart } from '../services/cartService';
const CART_ID_KEY = 'shopping_cart_id';


export const useCart = () => {
  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const getOrCreateCartId = useCallback(() => {
    let cartId = localStorage.getItem(CART_ID_KEY);
    if (!cartId) {
      cartId = self.crypto.randomUUID ? self.crypto.randomUUID() : Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
      localStorage.setItem(CART_ID_KEY, cartId);
    }
    return cartId;
  }, []);

  const fetchCart = useCallback(async () => {
    try {
      setLoading(true);
      const cartId = getOrCreateCartId();
      const data = await cartService.getCart(cartId);
      setCart({ ...data, id: cartId });
      setError(null);
    } catch (err: any) {
      // If cart not found on server, it might be expired or not created yet
      if (err.response && err.response.status === 404) {
        setCart({ id: getOrCreateCartId(), items: [], total: 0, count: 0 });
      } else {
        setError('Failed to fetch cart');
      }
    } finally {
      setLoading(false);
    }
  }, [getOrCreateCartId]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  const addItem = async (movieId: number, quantity: number = 1) => {
    try {
      const cartId = getOrCreateCartId();
      const updatedCart = await cartService.addItem(cartId, movieId, quantity);
      setCart({ ...updatedCart, id: cartId });
    } catch (err) {
      setError('Failed to add item to cart');
    }
  };

  const updateQuantity = async (itemId: number, quantity: number) => {
    if (quantity <= 0) {
      return removeItem(itemId);
    }
    try {
      const cartId = getOrCreateCartId();
      const updatedCart = await cartService.updateQuantity(cartId, itemId, quantity);
      setCart(updatedCart);
    } catch (err) {
      setError('Failed to update quantity');
    }
  };

  const removeItem = async (itemId: number) => {
    try {
      const cartId = getOrCreateCartId();
      const updatedCart = await cartService.removeItem(cartId, itemId);
      setCart(updatedCart);
    } catch (err) {
      setError('Failed to remove item');
    }
  };

  const clearCart = async () => {
    try {
      const cartId = getOrCreateCartId();
      await cartService.clearCart(cartId);
      setCart({ id: cartId, items: [], total: 0, count: 0 });
    } catch (err) {
      setError('Failed to clear cart');
    }
  };

  return {
    cart,
    loading,
    error,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
    refreshCart: fetchCart
  };
};
