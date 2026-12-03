import api from "./api";

export const getCart = async () => {
  const response = await api.get("/cart");
  return response.data;
};

export const addToCart = async (variantId, quantity = 1) => {
  const response = await api.post(`/cart/items/${variantId}`, null, {
    params: { quantity },
  });
  return response.data;
};

export const updateCartItem = async (variantId, quantity) => {
  const response = await api.put(`/cart/items/${variantId}`, null, {
    params: { quantity },
  });
  return response.data;
};

export const removeCartItem = async (variantId) => {
  const response = await api.delete(`/cart/items/${variantId}`);
  return response.data;
};

export const clearCart = async () => {
  const response = await api.delete("/cart");
  return response.data;
};
