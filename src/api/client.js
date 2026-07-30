import axios from 'axios';

// Points at the sarees-ecommerce-api backend. Configure in .env as
// VITE_API_BASE_URL (see .env.example). Falls back to localhost:3000/api
// for local development against the backend in this repo.
const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5003/api';

const client = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Normalizes backend error shape ({ message, error }) into a single
// readable string so every page can show it the same way.
client.interceptors.response.use(
  (response) => response,
  (error) => {
    const data = error?.response?.data;
    const message = data?.message || data?.error || error.message || 'Something went wrong. Please try again.';
    return Promise.reject(new Error(message));
  }
);

export default client;
