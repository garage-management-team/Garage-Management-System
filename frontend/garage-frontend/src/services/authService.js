import api from "./api";

export const loginManager = async (credentials) => {
    const response = await api.post("/auth/login", credentials);

    const {
        accessToken,
        refreshToken,
        tokenExpiration,
        managerDetails,
    } = response.data;

    // Store tokens
    localStorage.setItem("accessToken", accessToken);
    localStorage.setItem("refreshToken", refreshToken);

    if (tokenExpiration) {
        localStorage.setItem("tokenExpiration", tokenExpiration);
    }

    if (managerDetails) {
        localStorage.setItem(
            "managerDetails",
            JSON.stringify(managerDetails)
        );
    }

    return response.data;
};

export const forgotPassword = async (email) => {
    const response = await api.post("/auth/forgot-password", {
        email: email,
    });

    return response.data;
};