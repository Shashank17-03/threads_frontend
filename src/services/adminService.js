import api from "./api";

// Get all admin products with pagination
export const getAdminProducts = async (page = 0, size = 20) => {
  const response = await api.get("/admin/products", {
    params: { page, size },
  });
  return response.data;
};

// Get a single product with its variants
export const getAdminProductById = async (productId) => {
  const response = await api.get(`/admin/products/${productId}`);
  return response.data;
};

// Create a new product
export const createProduct = async (productData) => {
  const response = await api.post("/admin/products", productData);
  return response.data;
};

// Update an existing product
export const updateProduct = async (productId, productData) => {
  const response = await api.put(`/admin/products/${productId}`, productData);
  return response.data;
};

// Update product active status
export const updateProductStatus = async (productId, active) => {
  const response = await api.patch(
    `/admin/products/${productId}/status`,
    null,
    { params: { active } },
  );
  return response.data;
};

// Delete a product
export const deleteProduct = async (productId) => {
  const response = await api.delete(`/admin/products/${productId}`);
  return response.data;
};

// Get all customer orders
export const getAllAdminOrders = async () => {
  const response = await api.get("/admin/orders");
  return response.data;
};

// Update order status
export const updateOrderStatus = async (orderId, status) => {
  const response = await api.put(`/admin/orders/${orderId}/status`, { status });
  return response.data;
};

// Get all registered customers
export const getAllCustomers = async () => {
  const response = await api.get("/admin/customers");
  return response.data;
};
