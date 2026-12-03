import api from "./api";

export const getMyProfile = async () => {
  const response = await api.get("/customers/me");
  return response.data;
};

export const updateMyProfile = async (profileData) => {
  const response = await api.put("/customers/me", profileData);
  return response.data;
};
