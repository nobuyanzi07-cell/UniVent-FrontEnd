import { apiRequest } from './apiClient.js';

// register/login resolve to { token, user }; fetchMe resolves to the user.
export const register = ({ name, email, password }) =>
  apiRequest('/api/auth/register', { method: 'POST', body: { name, email, password } });

export const login = ({ email, password }) =>
  apiRequest('/api/auth/login', { method: 'POST', body: { email, password } });

export const fetchMe = () => apiRequest('/api/auth/me');
