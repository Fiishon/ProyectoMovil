import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

const API_URL = 'http://192.168.137.201:8000/api';

const api = axios.create({
  baseURL: API_URL,
    headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    },
});

api.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync('userToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
    return config;
}, (error) => {
    return Promise.reject(error);
});

export default api;