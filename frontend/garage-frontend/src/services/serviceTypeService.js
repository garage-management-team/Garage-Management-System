import api from "./api";

const SERVICE_TYPE_URL = "/service-types";

// Get all service types
export const getAllServiceTypes = async () => {
    const response = await api.get(SERVICE_TYPE_URL);
    return response.data;
};

// Get service type by ID
export const getServiceTypeById = async (serviceTypeId) => {
    const response = await api.get(`${SERVICE_TYPE_URL}/${serviceTypeId}`);
    return response.data;
};

// Create a new service type
export const createServiceType = async (serviceTypeData) => {
    const response = await api.post(SERVICE_TYPE_URL, serviceTypeData);
    return response.data;
};

// Update a service type
export const updateServiceType = async (serviceTypeId, serviceTypeData) => {
    const response = await api.put(
        `${SERVICE_TYPE_URL}/${serviceTypeId}`,
        serviceTypeData
    );
    return response.data;
};

// Activate or deactivate a service type
export const updateServiceTypeStatus = async (serviceTypeId, active) => {
    const response = await api.patch(
        `${SERVICE_TYPE_URL}/${serviceTypeId}/status`,
        null,
        {
            params: { active },
        }
    );
    return response.data;
};