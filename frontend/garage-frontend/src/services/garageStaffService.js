import api from "./api";

const STAFF_URL = "/staff";

export const getAllStaff = async () => {
  const response = await api.get(STAFF_URL);
  return response.data;
};

export const getStaffById = async (staffId) => {
  const response = await api.get(`${STAFF_URL}/${staffId}`);
  return response.data;
};

export const createStaff = async (staffData) => {
  const response = await api.post(STAFF_URL, staffData);
  return response.data;
};