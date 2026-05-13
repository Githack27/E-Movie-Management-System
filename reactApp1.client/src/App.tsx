import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import Login from './components/Login';
import Signup from './components/Signup';
import MovieCatalog from './components/MovieCatalog';
import MovieDetails from './components/MovieDetails';
import { AuthProvider } from './contexts/AuthContext';
import { useAuth } from './hooks/useAuth';
import ActorProfile from './components/Actors/ActorProfile';
import CinemaProfile from './components/Cinemas/CinemaProfile';
import ProducerProfile from './components/Producers/ProducerProfile';
import OrderHistoryReactView from './components/OrderHistoryReactView';
import UserDirectory from './components/UserDirectory';
import ShoppingCart from './components/ShoppingCart';

import NewMovie from './components/NewMovie';
import ProtectedRoute from './components/ProtectedRoute';
import AccessDenied from './components/AccessDenied';

function AuthWrapper() {
  const { isAuthenticated, loading } = useAuth();
  const navigate = useNavigate();

  if (loading) {
    return <div>Loading...</div>;
  }

  return (
    <Routes>
      <Route 
        path="/login" 
        element={
          !isAuthenticated ? (
            <Login onSwitchToSignup={() => navigate('/signup')} />
          ) : (
            <Navigate to="/" />
          )
        } 
      />
      <Route 
        path="/signup" 
        element={
          !isAuthenticated ? (
            <Signup onSwitchToLogin={() => navigate('/login')} />
          ) : (
            <Navigate to="/" />
          )
        } 
      />
      
      {/* Admin Protected Routes */}
      <Route path="/admin/users" element={<ProtectedRoute requireAdmin><UserDirectory /></ProtectedRoute>} />
      <Route path="/admin/movies/new" element={<ProtectedRoute requireAdmin><NewMovie /></ProtectedRoute>} />
      
      {/* Movie Routes */}
      <Route path="/movies/:id" element={<ProtectedRoute><MovieDetails /></ProtectedRoute>} />
      <Route path="/actors/:id" element={<ProtectedRoute><ActorProfile /></ProtectedRoute>} />
      <Route path="/cinemas/:id" element={<ProtectedRoute><CinemaProfile /></ProtectedRoute>} />
      <Route path="/producers/:id" element={<ProtectedRoute><ProducerProfile /></ProtectedRoute>} />
      
      {/* User Routes */}
      <Route path="/cart" element={<ProtectedRoute><ShoppingCart /></ProtectedRoute>} />
      <Route path="/orders" element={<ProtectedRoute><OrderHistoryReactView /></ProtectedRoute>} />
      
      {/* Static Error Routes */}
      <Route path="/access-denied" element={<AccessDenied />} />
      
      {/* Root/Catalog Route */}
      <Route 
        path="/" 
        element={
          <ProtectedRoute>
            <MovieCatalog />
          </ProtectedRoute>
        } 
      />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <AuthWrapper />
      </Router>
    </AuthProvider>
  );
}

export default App;
