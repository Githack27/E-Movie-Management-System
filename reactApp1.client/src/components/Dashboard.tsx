import { useAuth } from '../hooks/useAuth';
import './Dashboard.css';

function Dashboard() {
  const { userEmail, logout } = useAuth();

  return (
    <div className="dashboard-container">
      <div className="dashboard-card">
        <h1>Welcome!</h1>
        <div className="user-info">
          <p className="greeting">You are successfully logged in</p>
          <p className="email">
            <strong>Email:</strong> {userEmail}
          </p>
        </div>
        <button onClick={logout} className="logout-button">
          Logout
        </button>
      </div>
    </div>
  );
}

export default Dashboard;
