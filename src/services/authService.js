import axios from "axios";

const API_URL = "http://localhost:5000/api/auth"; // your backend base URL

const AuthService = {
  // Login user
  login: async (email, password) => {
    try {
      const response = await axios.post(`${API_URL}/login`, { email, password });
      if (response.data.token) {
        localStorage.setItem("token", response.data.token);
      }
      return response.data; // { token, user: { id, username, email } }
    } catch (error) {
      throw new Error(error.response?.data?.msg || "Login failed. Please try again.");
    }
  },

  // Register user
  register: async (username, email, password, role) => {
    try {
      const response = await axios.post(`${API_URL}/register`, {
        username,
        email,
        password,
        role,
      });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.msg || "Registration failed. Please try again.");
    }
  },

  // Alias for signup (so you can call AuthService.signup)
  signup: async (username, email, password, role) => {
    return await AuthService.register(username, email, password, role);
  },

  // Get current user
  getCurrentUser: () => {
    const token = localStorage.getItem("token");
    if (!token) return null;
    return JSON.parse(atob(token.split(".")[1])); // decode payload
  },

  // Logout
  logout: () => {
    localStorage.removeItem("token");
  },
};

export default AuthService;
