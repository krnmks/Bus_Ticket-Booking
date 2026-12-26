import axios from "axios";
import { refreshToken } from "./auth";
import { store } from "../store/store";

axios.interceptors.request.use((config) => {
  const token = store.getState().auth.accessToken;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

axios.interceptors.response.use(
  (res) => res,
  async (error) => {
    const originalRequest = error.config;

    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      !originalRequest.url.includes("/auth/refresh")
    ) {
      originalRequest._retry = true;
      await refreshToken();
      const token = store.getState().auth.accessToken;
      if (token) {
        originalRequest.headers.Authorization = `Bearer ${token}`;
        return axios.request(originalRequest);
      }
    }

    return Promise.reject(error);
  }
);
