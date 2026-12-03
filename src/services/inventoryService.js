import api from "./api";

// Get inventory for all product variants
export const getAllInventory = async () => {
  const response = await api.get("/inventory");
  return response.data;
};

// Get inventory for a specific variant
export const getInventoryByVariant = async (variantId) => {
  const response = await api.get(`/inventory/variant/${variantId}`);
  return response.data;
};

// Create inventory for a variant
export const createInventory = async (inventoryData) => {
  const response = await api.post("/inventory", inventoryData);
  return response.data;
};

// Add quantity to existing inventory
export const addInventoryQuantity = async (variantId, quantityToAdd) => {
  const response = await api.put(`/inventory/variant/${variantId}`, {
    quantityToAdd,
  });
  return response.data;
};

// Get inventory items with low stock
export const getLowStockInventory = async () => {
  const response = await api.get("/inventory/low-stock");
  return response.data;
};
