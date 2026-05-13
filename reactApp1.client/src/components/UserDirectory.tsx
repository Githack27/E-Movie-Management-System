import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminService, type UserDto } from '../services/adminService';
import './UserDirectory.css';

const UserDirectory: React.FC = () => {
  const navigate = useNavigate();
  const [users, setUsers] = useState<UserDto[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const data = await adminService.getUsers();
      setUsers(data);
      setError(null);
    } catch (err: any) {
      console.error('Failed to fetch users:', err);
      setError(err.response?.data?.message || 'Failed to load user directory. Ensure you have admin privileges.');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="user-directory-container">
      <div className="user-directory-card">
        <div className="user-directory-header">
          <h1>Admin User Directory</h1>
          <div className="header-actions-group">
            <button onClick={() => navigate('/')} className="logout-button" style={{ padding: '8px 20px', fontSize: '14px', marginRight: '10px', background: '#6c757d' }}>
              Back to Catalog
            </button>
            <button onClick={fetchUsers} className="logout-button" style={{ padding: '8px 20px', fontSize: '14px' }}>
              Refresh
            </button>
          </div>
        </div>

        {error && <div className="error-message">{error}</div>}

        {loading ? (
          <div className="loading-spinner">Loading registered users...</div>
        ) : (
          <div className="user-table-container">
            <table className="user-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Username / Email</th>
                  <th>Registered Date</th>
                </tr>
              </thead>
              <tbody>
                {users.length > 0 ? (
                  users.map((user) => (
                    <tr key={user.id}>
                      <td className="user-id">{user.id}</td>
                      <td className="user-email">{user.email}</td>
                      <td className="user-date">{formatDate(user.createdAt)}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={3} style={{ textAlign: 'center', padding: '30px' }}>
                      No users found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserDirectory;