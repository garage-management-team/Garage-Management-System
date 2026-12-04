import api from "./api";

const SERVICE_SLOT_URL = "/service-slots";

export const getAllServiceSlots = async () => {
  const response = await api.get(SERVICE_SLOT_URL);
  return response.data;
};

export const getServiceSlotById = async (slotId) => {
  const response = await api.get(`${SERVICE_SLOT_URL}/${slotId}`);
  return response.data;
};

export const createServiceSlot = async (slotData) => {
  const response = await api.post(SERVICE_SLOT_URL, slotData);
  return response.data;
};

export const updateServiceSlot = async (slotId, slotData) => {
  const response = await api.put(`${SERVICE_SLOT_URL}/${slotId}`, slotData);
  return response.data;
};

export const deactivateServiceSlot = async (slotId) => {
  const response = await api.patch(
    `${SERVICE_SLOT_URL}/${slotId}/deactivate`
  );
  return response.data;
};

export const activateServiceSlot = async (slotId) => {
  const response = await api.patch(
    `${SERVICE_SLOT_URL}/${slotId}/activate`
  );
  return response.data;
};

export const getAvailableServiceSlots = async (serviceTypeId, date) => {
  const response = await api.get(`${SERVICE_SLOT_URL}/available`, {
    params: {
      serviceTypeId,
      date,
    },
  });

  return response.data;
};
