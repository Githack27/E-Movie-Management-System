import { useState, useEffect, useMemo, useCallback } from 'react';
import { orderService, type Order } from '../services/orderService';

export interface SortConfig {
  key: keyof Order | 'orderItemsCount';
  direction: 'asc' | 'desc';
}

export interface Pagination {
  currentPage: number;
  pageSize: number;
  totalItems: number;
}

export const useOrderHistory = (isAdmin: boolean = false) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [sortConfig, setSortConfig] = useState<SortConfig>({ key: 'orderDate', direction: 'desc' });
  const [pagination, setPagination] = useState<Pagination>({
    currentPage: 1,
    pageSize: 5,
    totalItems: 0,
  });

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = isAdmin 
        ? await orderService.getAllOrders() 
        : await orderService.getMyOrders();
      setOrders(data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch order history.');
      console.error('Error fetching orders:', err);
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const processedOrders = useMemo(() => {
    let result = [...orders];

    // Filter
    if (searchTerm) {
      const lowerSearch = searchTerm.toLowerCase();
      result = result.filter(order => 
        order.id.toString().includes(lowerSearch) ||
        order.email.toLowerCase().includes(lowerSearch) ||
        order.totalPrice.toString().includes(lowerSearch) ||
        new Date(order.orderDate).toLocaleDateString().includes(lowerSearch)
      );
    }

    // Sort
    result.sort((a, b) => {
      let valA: any;
      let valB: any;

      if (sortConfig.key === 'orderItemsCount') {
        valA = a.orderItems?.length || 0;
        valB = b.orderItems?.length || 0;
      } else {
        valA = a[sortConfig.key];
        valB = b[sortConfig.key];
      }

      if (valA < valB) return sortConfig.direction === 'asc' ? -1 : 1;
      if (valA > valB) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });

    return result;
  }, [orders, searchTerm, sortConfig]);

  const paginatedOrders = useMemo(() => {
    const start = (pagination.currentPage - 1) * pagination.pageSize;
    const end = start + pagination.pageSize;
    return processedOrders.slice(start, end);
  }, [processedOrders, pagination.currentPage, pagination.pageSize]);

  useEffect(() => {
    setPagination(prev => ({
      ...prev,
      totalItems: processedOrders.length,
      currentPage: 1 // Reset to first page on filter/sort
    }));
  }, [processedOrders.length]);

  const updateSearchTerm = (term: string) => {
    setSearchTerm(term);
  };

  const updateSort = (key: SortConfig['key']) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  const updatePage = (page: number) => {
    setPagination(prev => ({ ...prev, currentPage: page }));
  };

  const updatePageSize = (size: number) => {
    setPagination(prev => ({ ...prev, pageSize: size, currentPage: 1 }));
  };

  return {
    orders: paginatedOrders,
    loading,
    error,
    searchTerm,
    sortConfig,
    pagination: {
      ...pagination,
      totalPages: Math.ceil(pagination.totalItems / pagination.pageSize)
    },
    updateSearchTerm,
    updateSort,
    updatePage,
    updatePageSize,
    refresh: fetchOrders
  };
};
