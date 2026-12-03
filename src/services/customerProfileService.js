import api from "./api";

// Retrieve the currently authenticated customer's profile.
export const getMyProfile = async () => {
  const response = await api.get("/customers/me");
  return response.data;
};

// Update the currently authenticated customer's profile.
export const updateMyProfile = async (profileData) => {
  const response = await api.put("/customers/me", profileData);
  return response.data;
};
