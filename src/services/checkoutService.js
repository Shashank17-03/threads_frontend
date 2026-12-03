import api from "./api";

export const checkout = async (checkoutData) => {
  const response = await api.post("/checkout", {
    shippingAddress: checkoutData.shippingAddress,
    contactPhone: checkoutData.contactPhone,
    paymentMethod: checkoutData.paymentMethod,
  });

  return response.data;
};

export const verifyPayment = async (orderNumber) => {
  const response = await api.post(
    `/checkout/${encodeURIComponent(orderNumber)}/verify`,
  );

  return response.data;
};
