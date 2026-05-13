import api from '../api/api';

export interface RegisterRequest {
  email: string;
  password: string;
}

export interface LoginRequest {
  email: string;
  password: string;
  cartId?: string;
}

export interface AuthResponse {
  token: string;
  email: string;
  message?: string;
  roles?: string[];
}

const decodeToken = (token: string) => {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
    }).join(''));

    return JSON.parse(jsonPayload);
  } catch (e) {
    return null;
  }
};

export const authService = {
  register: async (data: RegisterRequest): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>('/auth/register', data);
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('email', response.data.email);
      const decoded = decodeToken(response.data.token);
      if (decoded && decoded["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"]) {
        const roles = decoded["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"];
        localStorage.setItem('roles', JSON.stringify(Array.isArray(roles) ? roles : [roles]));
      } else {
        localStorage.setItem('roles', JSON.stringify([]));
      }
    }
    return response.data;
  },

  login: async (data: LoginRequest): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>('/auth/login', data);
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('email', response.data.email);
      const decoded = decodeToken(response.data.token);
      if (decoded && decoded["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"]) {
        const roles = decoded["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"];
        localStorage.setItem('roles', JSON.stringify(Array.isArray(roles) ? roles : [roles]));
      } else {
        localStorage.setItem('roles', JSON.stringify([]));
      }
    }
    return response.data;
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('email');
    localStorage.removeItem('roles');
  },

  isAuthenticated: (): boolean => {
    return !!localStorage.getItem('token');
  },

  getEmail: (): string | null => {
    return localStorage.getItem('email');
  },

  getRoles: (): string[] => {
    const roles = localStorage.getItem('roles');
    return roles ? JSON.parse(roles) : [];
  },

  isAdmin: (): boolean => {
    const roles = authService.getRoles();
    return roles.includes('Admin');
  }
};
