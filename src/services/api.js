import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:8086/api",
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use(
  (config) => {
    const url = config.url || "";

    const isAuthRequest =
      url.startsWith("/admin/login") ||
      url.startsWith("/customers/login") ||
      url.startsWith("/customers/register");

    if (isAuthRequest) {
      delete config.headers.Authorization;
      return config;
    }

    const isAdminRequest =
      url.startsWith("/admin/") || url.startsWith("/inventory");

    const isCustomerRequest =
      url.startsWith("/customers/me") ||
      url.startsWith("/cart") ||
      url.startsWith("/checkout") ||
      url.startsWith("/orders") ||
      url.startsWith("/fit");

    let token = null;

    if (isAdminRequest) {
      token = localStorage.getItem("adminToken");
    } else if (isCustomerRequest) {
      token = localStorage.getItem("customerToken");
    }

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    } else {
      delete config.headers.Authorization;
    }

    return config;
  },
  (error) => Promise.reject(error),
);

// Logs the user out cleanly when the server rejects an expired or invalid token.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || "";
    const hadToken = Boolean(error.config?.headers?.Authorization);

    const isAuthRequest =
      url.startsWith("/admin/login") ||
      url.startsWith("/customers/login") ||
      url.startsWith("/customers/register");

    // Wrong passwords and guest requests are not expired sessions.
    if (status !== 401 || isAuthRequest || !hadToken) {
      return Promise.reject(error);
    }

    const isAdminRequest =
      url.startsWith("/admin/") || url.startsWith("/inventory");

    if (isAdminRequest) {
      localStorage.removeItem("adminToken");
      localStorage.removeItem("adminId");
      localStorage.removeItem("adminName");
      localStorage.removeItem("adminEmail");
      localStorage.removeItem("adminExpiresAt");

      if (window.location.pathname !== "/admin/login") {
        window.location.assign("/admin/login");
      }
    } else {
      localStorage.removeItem("customerToken");
      window.dispatchEvent(new Event("cartUpdated"));

      if (window.location.pathname !== "/account") {
        window.location.assign("/account");
      }
    }

    return Promise.reject(error);
  },
);

export default api;
