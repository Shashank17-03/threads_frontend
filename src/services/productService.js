import api from "./api";

export const getAllProducts = async (params = {}) => {
  const response = await api.get("/products", { params });
  return response.data;
};

export const getProductById = async (productId) => {
  const response = await api.get(`/products/${productId}`);
  return response.data;
};

export const getProductVariants = async (productId) => {
  const response = await api.get(`/products/${productId}/variants`);
  return response.data;
};

export const getProductCategories = async () => {
  const response = await api.get("/products/categories");
  return response.data;
};
