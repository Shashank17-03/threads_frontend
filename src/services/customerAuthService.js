import api from "./api";
import { addToCart } from "./cartService";

export const registerCustomer = async (customerData) => {
  const response = await api.post("/customers/register", customerData);
  return response.data;
};

// Transfers guest-cart items into the logged-in customer's database cart.
export const migrateGuestCart = async () => {
  let guestCart;

  try {
    const storedCart = localStorage.getItem("guestCart");

    if (!storedCart) {
      window.dispatchEvent(new Event("cartUpdated"));
      return { migratedCount: 0, failedCount: 0 };
    }

    guestCart = JSON.parse(storedCart);

    if (!Array.isArray(guestCart)) {
      return { migratedCount: 0, failedCount: 1 };
    }
  } catch (error) {
    console.error("Unable to read guest cart:", error);

    // Preserve the original stored data instead of deleting it.
    return { migratedCount: 0, failedCount: 1 };
  }

  if (guestCart.length === 0) {
    localStorage.removeItem("guestCart");
    window.dispatchEvent(new Event("cartUpdated"));

    return { migratedCount: 0, failedCount: 0 };
  }

  const remainingItems = [...guestCart];
  let migratedCount = 0;
  let index = 0;

  while (index < remainingItems.length) {
    const item = remainingItems[index];
    const variantId = Number(item?.variantId);
    const quantity = Number(item?.quantity);

    // Keep invalid entries so that no guest-cart data is silently discarded.
    if (
      !Number.isInteger(variantId) ||
      variantId <= 0 ||
      !Number.isInteger(quantity) ||
      quantity <= 0
    ) {
      index++;
      continue;
    }

    try {
      await addToCart(variantId, quantity);

      // Remove only the item confirmed as added by the backend.
      remainingItems.splice(index, 1);
      migratedCount++;

      // Save progress after every successful transfer.
      if (remainingItems.length > 0) {
        localStorage.setItem("guestCart", JSON.stringify(remainingItems));
      } else {
        localStorage.removeItem("guestCart");
      }
    } catch (error) {
      console.error("Guest cart item migration failed:", error);

      // Preserve this item and continue with the remaining items.
      index++;
    }
  }

  window.dispatchEvent(new Event("cartUpdated"));

  return {
    migratedCount,
    failedCount: remainingItems.length,
  };
};

export const loginCustomer = async (credentials) => {
  const response = await api.post("/customers/login", credentials);
  const customer = response.data;

  if (!customer.token) {
    throw new Error("Authentication token was not received.");
  }

  localStorage.setItem("customerToken", customer.token);

  let cartMigration;

  try {
    cartMigration = await migrateGuestCart();
  } catch (error) {
    console.error("Guest cart migration could not be completed:", error);

    cartMigration = {
      migratedCount: 0,
      failedCount: 1,
    };
  }

  // Keep the original customer response fields and include migration results.
  return {
    ...customer,
    cartMigration,
  };
};

export const registerAndLoginCustomer = async (customerData) => {
  await registerCustomer(customerData);

  return loginCustomer({
    email: customerData.email,
    password: customerData.password,
  });
};

export const logoutCustomer = () => {
  localStorage.removeItem("customerToken");
  window.dispatchEvent(new Event("cartUpdated"));
};
