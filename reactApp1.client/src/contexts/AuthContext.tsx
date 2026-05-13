import React, { createContext, useState, useEffect, type ReactNode } from 'react';
import { authService, type LoginRequest, type RegisterRequest } from '../services/authService';

interface AuthContextType {
  isAuthenticated: boolean;
  userEmail: string | null;
  roles: string[];
  isAdmin: boolean;
  login: (data: LoginRequest) => Promise<void>;
  register: (data: RegisterRequest) => Promise<void>;
  logout: () => void;
  loading: boolean;
  error: string | null;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [roles, setRoles] = useState<string[]>([]);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const checkAuth = () => {
      const isAuth = authService.isAuthenticated();
      const email = authService.getEmail();
      const currentRoles = authService.getRoles();
      setIsAuthenticated(isAuth);
      setUserEmail(email);
      setRoles(currentRoles);
      setIsAdmin(authService.isAdmin());
      setLoading(false);
    };

    checkAuth();
  }, []);

  const login = async (data: LoginRequest) => {
    setLoading(true);
    setError(null);
    try {
      const cartId = localStorage.getItem('shopping_cart_id');
      const response = await authService.login({ ...data, cartId: cartId || undefined });
      setIsAuthenticated(true);
      setUserEmail(response.email);
      const currentRoles = authService.getRoles();
      setRoles(currentRoles);
      setIsAdmin(authService.isAdmin());
    } catch (err: any) {
      setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const register = async (data: RegisterRequest) => {
    setLoading(true);
    setError(null);
    try {
      const response = await authService.register(data);
      setIsAuthenticated(true);
      setUserEmail(response.email);
      const currentRoles = authService.getRoles();
      setRoles(currentRoles);
      setIsAdmin(authService.isAdmin());
    } catch (err: any) {
      setError(err.response?.data?.message || 'Registration failed. Email might already exist.');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    authService.logout();
    setIsAuthenticated(false);
    setUserEmail(null);
    setRoles([]);
    setIsAdmin(false);
    setError(null);
  };

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        userEmail,
        roles,
        isAdmin,
        login,
        register,
        logout,
        loading,
        error,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
