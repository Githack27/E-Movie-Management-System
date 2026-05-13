import api from '../api/api';

export interface OrderItem {
  id: number;
  orderId: number;
  movieId: number;
  movieName: string;
  quantity: number;
  price: number;
}

export interface Order {
  id: number;
  email: string;
  userId: number;
  orderDate: string;
  totalPrice: number;
  orderItems: OrderItem[];
}

export const orderService = {
  getMyOrders: async (): Promise<Order[]> => {
    const response = await api.get<Order[]>('/orders/OrderHistory');
    return response.data;
  },

  getAllOrders: async (): Promise<Order[]> => {
    // Note: This endpoint should be protected by Admin role on the backend
    const response = await api.get<Order[]>('/orders/OrderHistory');
    return response.data;
  },

  getById: async (id: number): Promise<Order> => {
    const response = await api.get<Order>(`/orders/${id}`);
    return response.data;
  },

  completeOrder: async (): Promise<any> => {
    const response = await api.post<any>('/orders/CompleteOrder');
    return response.data;
  },

  finalizePayment: async (paypalOrderId: string): Promise<any> => {
    const response = await api.post<any>('/payment/finalize', { paypalOrderId });
    return response.data;
  }
};
