import React from 'react';
import { useAuth } from '../hooks/useAuth';
import { useOrderHistory } from '../hooks/useOrderHistory';
import './OrderHistoryReactView.css';

const OrderHistoryReactView: React.FC = () => {
  const { isAdmin } = useAuth();
  const {
    orders,
    loading,
    error,
    searchTerm,
    sortConfig,
    pagination,
    updateSearchTerm,
    updateSort,
    updatePage,
    updatePageSize
  } = useOrderHistory(isAdmin);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getSortIcon = (key: string) => {
    if (sortConfig.key !== key) return '↕️';
    return sortConfig.direction === 'asc' ? '↑' : '↓';
  };

  if (loading) return <div className="loading">Loading order history...</div>;
  if (error) return <div className="error-message">{error}</div>;

  return (
    <div className="order-history-container">
      <div className="dashboard-header">
        <h1>{isAdmin ? 'System Order History (Admin)' : 'My Order History'}</h1>
        <div className="controls">
          <div className="search-box">
            <input
              type="text"
              placeholder="Search orders..."
              value={searchTerm}
              onChange={(e) => updateSearchTerm(e.target.value)}
            />
          </div>
          <div className="page-size-selector">
            <label>Show: </label>
            <select 
              value={pagination.pageSize} 
              onChange={(e) => updatePageSize(Number(e.target.value))}
            >
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
            </select>
          </div>
        </div>
      </div>

      <div className="table-responsive">
        <table className="order-table">
          <thead>
            <tr>
              <th onClick={() => updateSort('id')}>Order ID {getSortIcon('id')}</th>
              {isAdmin && <th onClick={() => updateSort('email')}>User Email {getSortIcon('email')}</th>}
              <th onClick={() => updateSort('orderDate')}>Date {getSortIcon('orderDate')}</th>
              <th onClick={() => updateSort('totalPrice')}>Total {getSortIcon('totalPrice')}</th>
              <th onClick={() => updateSort('orderItemsCount')}>Items {getSortIcon('orderItemsCount')}</th>
              <th>Details</th>
            </tr>
          </thead>
          <tbody>
            {orders.length > 0 ? (
              orders.map((order) => (
                <tr key={order.id}>
                  <td>#{order.id}</td>
                  {isAdmin && <td>{order.email}</td>}
                  <td>{formatDate(order.orderDate)}</td>
                  <td>${order.totalPrice.toFixed(2)}</td>
                  <td>{order.orderItems?.length || 0}</td>
                  <td>
                    <button className="details-btn" onClick={() => console.log('View details for order', order.id)}>
                      View
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={isAdmin ? 6 : 5} className="no-data">No orders found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="pagination-controls">
        <span>
          Showing {orders.length} of {pagination.totalItems} orders
        </span>
        <div className="pagination-buttons">
          <button 
            disabled={pagination.currentPage === 1} 
            onClick={() => updatePage(pagination.currentPage - 1)}
          >
            Previous
          </button>
          <span className="page-info">
            Page {pagination.currentPage} of {pagination.totalPages || 1}
          </span>
          <button 
            disabled={pagination.currentPage === pagination.totalPages || pagination.totalPages === 0} 
            onClick={() => updatePage(pagination.currentPage + 1)}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
};

export default OrderHistoryReactView;
