import api from "./api";

export const customerLogin = async (credentials) => {
  const response = await api.post("/customers/login", credentials);
  localStorage.setItem("customerToken", response.data.token);
  return response.data;
};

export const adminLogin = async (credentials) => {
  const response = await api.post("/admin/login", credentials);
  localStorage.setItem("adminToken", response.data.token);
  return response.data;
};

export const customerRegister = async (customerData) => {
  const response = await api.post("/customers/register", customerData);
  return response.data;
};

export const customerLogout = () => {
  localStorage.removeItem("customerToken");
};

export const adminLogout = () => {
  localStorage.removeItem("adminToken");
};
