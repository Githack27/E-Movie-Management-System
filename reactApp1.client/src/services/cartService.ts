import api from '../api/api';
import type { Movie } from './movieService';

export interface CartItem {
  id: number;
  movieId: number;
  movie: Movie;
  quantity: number;
}

export interface Cart {
  id?: string;
  items: CartItem[];
  total: number;
  count: number;
}

export const cartService = {
  getCart: async (cartId: string): Promise<Cart> => {
    const response = await api.get<Cart>('/shoppingcart', {
      headers: { 'X-Cart-Id': cartId }
    });
    return response.data;
  },

  addItem: async (cartId: string, movieId: number, quantity: number): Promise<Cart> => {
    await api.post('/shoppingcart/add', { movieId, quantity }, {
      headers: { 'X-Cart-Id': cartId }
    });
    return cartService.getCart(cartId);
  },

  updateQuantity: async (cartId: string, itemId: number, quantity: number): Promise<Cart> => {
    await api.put(`/shoppingcart/update/${itemId}`, { quantity }, {
      headers: { 'X-Cart-Id': cartId }
    });
    return cartService.getCart(cartId);
  },

  removeItem: async (cartId: string, itemId: number): Promise<Cart> => {
    await api.delete(`/shoppingcart/remove/${itemId}`, {
      headers: { 'X-Cart-Id': cartId }
    });
    return cartService.getCart(cartId);
  },

  clearCart: async (cartId: string): Promise<void> => {
    await api.delete('/shoppingcart/clear', {
      headers: { 'X-Cart-Id': cartId }
    });
  }
};
