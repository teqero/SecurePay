import { Platform } from 'react-native';

const defaultBaseUrl = Platform.select({
  android: 'http://10.0.2.2:3001',
  ios: 'http://localhost:3001',
  default: 'http://localhost:3001',
});

export const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL || defaultBaseUrl;

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  let payload;
  try {
    payload = await response.json();
  } catch (error) {
    payload = null;
  }

  if (!response.ok) {
    const errorMessage = payload?.error || payload?.message || 'Falha na comunicacao com a API';
    throw new Error(errorMessage);
  }

  return payload;
}

export const securePayApi = {
  getHealth: () => request('/health'),
  getApiTest: () => request('/api/test'),
  getPaymentMethods: () => request('/api/payments/methods'),
  verify: (token) =>
    request('/api/auth/verify', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }),
  login: (email, password) =>
    request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
};
