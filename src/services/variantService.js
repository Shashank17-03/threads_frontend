import api from "./api";

export const getVariantById = async (variantId) => {
  const response = await api.get(`/admin/variants/${variantId}`);
  return response.data;
};

export const getVariantsByProduct = async (productId) => {
  const response = await api.get(`/admin/variants/product/${productId}`);
  return response.data;
};

export const createVariants = async (variantData) => {
  const response = await api.post("/admin/variants", variantData);
  return response.data;
};

export const updateVariantStatus = async (variantId, active) => {
  const response = await api.patch(
    `/admin/variants/${variantId}/status`,
    null,
    { params: { active } },
  );
  return response.data;
};
