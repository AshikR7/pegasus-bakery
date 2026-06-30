const API_BASE = "/api";

function getHeaders() {
  const token = localStorage.getItem("access_token");
  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function request(url, options = {}) {
  const response = await fetch(`${API_BASE}${url}`, {
    ...options,
    headers: { ...getHeaders(), ...options.headers },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message =
      data.detail ||
      data.error ||
      Object.values(data).flat().join(", ") ||
      "Something went wrong";
    throw new Error(message);
  }

  return data;
}

export const api = {
  login: (username, password) =>
    request("/auth/login/", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    }),

  register: (data) =>
    request("/auth/register/", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  getMe: () => request("/auth/me/"),

  getProducts: () => request("/products/?available=true"),

  getOrders: (status) => {
    const query = status ? `?status=${status}` : "";
    return request(`/orders/${query}`);
  },

  createOrder: (data) =>
    request("/orders/", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  updateOrderStatus: (id, status) =>
    request(`/orders/${id}/`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),

  getDashboard: () => request("/orders/dashboard/"),
};
