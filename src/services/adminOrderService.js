import api from "./api";

export const getAdminOrders = async (params = {}) => {
  const response = await api.get("/admin/orders", { params });
  return response.data;
};

export const updateAdminOrderStatus = async (orderId, status) => {
  const response = await api.put(`/admin/orders/${orderId}/status`, {
    status,
  });
  return response.data;
};
