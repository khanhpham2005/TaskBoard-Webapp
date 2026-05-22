const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export function getStoredAuth() {
  const token = localStorage.getItem("taskboard_token");
  const user = localStorage.getItem("taskboard_user");
  return {
    token,
    user: user ? JSON.parse(user) : null
  };
}

export function saveAuth({ token, user }) {
  localStorage.setItem("taskboard_token", token);
  localStorage.setItem("taskboard_user", JSON.stringify(user));
}

export function clearAuth() {
  localStorage.removeItem("taskboard_token");
  localStorage.removeItem("taskboard_user");
}

export async function apiRequest(path, options = {}, token) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {})
    }
  });

  if (response.status === 204) return null;

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || "Something went wrong");
  }

  return data;
}
