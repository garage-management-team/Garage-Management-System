import api from "./api";

// Fetch all dashboard data
export const getDashboardData = async () => {
  const response = await api.get("/dashboard");
  return response.data;
};