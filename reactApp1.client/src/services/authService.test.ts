// @ts-nocheck 
import { authService } from './authService';
import api from '../api/api';
import MockAdapter from 'axios-mock-adapter';

const mock = new MockAdapter(api);

// Mock decodeToken logic within the test context
const createFakeJwt = (roles?: string | string[]) => {
  const header = btoa(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const payload: any = {
    "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name": "test@user.com",
    "exp": Math.floor(Date.now() / 1000) + (60 * 60)
  };
  if (roles) {
    payload["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"] = roles;
  }
  const payloadBase64 = btoa(JSON.stringify(payload));
  return `${header}.${payloadBase64}.signature`;
};

describe('authService_login', () => {
  beforeEach(() => {
    localStorage.clear();
    mock.reset();
  });

  it('should store token and email in localStorage upon successful login', async () => {
    const loginData = { email: 'user@example.com', password: 'Password123' };
    const responseData = { token: createFakeJwt(), email: 'user@example.com' };
    mock.onPost('/auth/login').reply(200, responseData);

    const result = await authService.login(loginData);

    expect(result.token).toBe(responseData.token);
    expect(localStorage.getItem('token')).toBe(responseData.token);
    expect(localStorage.getItem('email')).toBe('user@example.com');
    expect(localStorage.getItem('roles')).toBe('[]');
  });

  it('should extract and store roles from JWT correctly (single role)', async () => {
     const loginData = { email: 'admin@example.com', password: 'AdminPassword' };
     const token = createFakeJwt('Admin');
     const responseData = { token: token, email: 'admin@example.com' };
     mock.onPost('/auth/login').reply(200, responseData);

     await authService.login(loginData);

     const roles = JSON.parse(localStorage.getItem('roles') || '[]');
     expect(roles).toEqual(['Admin']);
  });

  it('should extract and store roles from JWT correctly (multiple roles)', async () => {
     const loginData = { email: 'admin@example.com', password: 'AdminPassword' };
     const token = createFakeJwt(['Admin', 'User']);
     const responseData = { token: token, email: 'admin@example.com' };
     mock.onPost('/auth/login').reply(200, responseData);

     await authService.login(loginData);

     const roles = JSON.parse(localStorage.getItem('roles') || '[]');
     expect(roles).toEqual(['Admin', 'User']);
  });

  it('should handle API errors gracefully', async () => {
    const loginData = { email: 'wrong@example.com', password: 'wrong' };
    mock.onPost('/auth/login').reply(401, { message: 'Unauthorized' });

    await expect(authService.login(loginData)).rejects.toThrow();
  });
});
