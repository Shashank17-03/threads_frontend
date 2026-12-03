import api from "./api";

// Calculate recommended clothing sizes
export const calculateFit = async (fitData) => {
  const response = await api.post("/fit/calculate", fitData);
  return response.data;
};

// Get customer's saved fit profile
export const getMyFitProfile = async () => {
  const response = await api.get("/fit/profile");
  return response.data;
};

// Delete customer's saved fit profile
export const deleteMyFitProfile = async () => {
  const response = await api.delete("/fit/profile");
  return response.data;
};
