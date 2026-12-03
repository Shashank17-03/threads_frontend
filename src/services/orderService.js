import api from "./api";

export const getMyOrders = async () => {
  const response = await api.get("/orders");
  return response.data;
};

export const getOrderById = async (orderId) => {
  const response = await api.get(`/orders/${orderId}`);
  return response.data;
};

export const cancelOrder = async (orderId) => {
  const response = await api.patch(`/orders/${orderId}/cancel`);
  return response.data;
};

// Customer confirms that a shipped order has been received.
export const confirmDelivery = async (orderId) => {
  const response = await api.patch(`/orders/${orderId}/confirm-delivery`);
  return response.data;
};
