
import axios from 'axios';

// Create an instance for public requests
export const axiosPublic = axios.create({
  baseURL: 'http://localhost:5000/api',
  withCredentials: true,
});

// A private instance for authenticated requests
export const axiosPrivate = axios.create({
  baseURL: 'http://localhost:5000/api',
  withCredentials: true,
});

// This will hold the current token
let inMemoryAccessToken = null;
let isRefreshing = false;
let refreshPromise = null;

// The request interceptor will add the in-memory access token to the headers
axiosPrivate.interceptors.request.use(
  (config) => {
    if (!config.headers['Authorization']) {
      config.headers['Authorization'] = `Bearer ${inMemoryAccessToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// The response interceptor will handle token refreshing
axiosPrivate.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Check if it's a 403 error and not a retry
    if (error.response?.status === 403 && !originalRequest._retry) {
      originalRequest._retry = true;

      // If we are not already refreshing, start the refresh process
      if (!isRefreshing) {
        isRefreshing = true;

        // Start the refresh call and store its promise
        refreshPromise = axiosPublic.post('/auth/refresh-token')
          .then((response) => {
            isRefreshing = false;
            refreshPromise = null;

            const { accessToken } = response.data;
            inMemoryAccessToken = accessToken;
            return accessToken; // Resolve the promise with the new token
          })
          .catch((err) => {
            isRefreshing = false;
            refreshPromise = null;
            
            // If refresh fails, log out
            console.error("Token refresh failed:", err);
            // window.location.href = '/login'; // Redirect to login
            return Promise.reject(err);
          });
      }

      // All requests (the first and subsequent ones) will wait on refreshPromise
      try {
        const newAccessToken = await refreshPromise;
        originalRequest.headers['Authorization'] = `Bearer ${newAccessToken}`;
        return axiosPrivate(originalRequest); // Retry the original request
      } catch (err) {
        return Promise.reject(err);
      }
    }

    return Promise.reject(error);
  }
);

// A simple way to get and set the token in memory
export const setInMemoryAccessToken = (token) => {
  inMemoryAccessToken = token;
};
