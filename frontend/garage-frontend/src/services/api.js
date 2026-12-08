import axios from "axios";

const api = axios.create({
    baseURL: "http://localhost:8082/api",
    headers: {
        "Content-Type": "application/json",
    },
});

// Separate Axios instance for refreshing tokens
const refreshApi = axios.create({
    baseURL: "http://localhost:8082/api",
    headers: {
        "Content-Type": "application/json",
    },
});

// Shared refresh request
let refreshPromise = null;

// Attach access token to requests
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("accessToken");

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },
    (error) => Promise.reject(error)
);

// Handle expired access tokens
api.interceptors.response.use(
    (response) => response,

    async (error) => {
        const originalRequest = error.config;

        if (!originalRequest || error.response?.status !== 401) {
            return Promise.reject(error);
        }

        // Do not refresh tokens for authentication endpoints
        const authEndpoints = [
            "/auth/login",
            "/auth/logout",
            "/auth/refresh",
            "/auth/forgot-password",
            "/auth/reset-password",
        ];

        const isAuthEndpoint = authEndpoints.some((endpoint) =>
            originalRequest.url?.includes(endpoint)
        );

        if (isAuthEndpoint) {
            return Promise.reject(error);
        }

        // Prevent infinite retry loops
        if (originalRequest._retry) {
            return Promise.reject(error);
        }

        originalRequest._retry = true;

        const refreshToken = localStorage.getItem("refreshToken");

        if (!refreshToken) {
            logout();
            return Promise.reject(error);
        }

        try {
            // If a refresh is already in progress, wait for it.
            // Otherwise, start a new refresh request.
            if (!refreshPromise) {
                refreshPromise = refreshApi
                    .post("/auth/refresh", {
                        refreshToken: refreshToken,
                    })
                    .then((response) => {
                        const {
                            accessToken,
                            refreshToken: newRefreshToken,
                            tokenExpiration,
                        } = response.data;

                        // Save the newly generated tokens
                        localStorage.setItem("accessToken", accessToken);
                        localStorage.setItem(
                            "refreshToken",
                            newRefreshToken
                        );

                        if (tokenExpiration) {
                            localStorage.setItem(
                                "tokenExpiration",
                                tokenExpiration
                            );
                        }

                        return accessToken;
                    })
                    .catch((refreshError) => {
                        logout();
                        throw refreshError;
                    })
                    .finally(() => {
                        refreshPromise = null;
                    });
            }

            const newAccessToken = await refreshPromise;

            // Retry the original request with the new access token
            originalRequest.headers.Authorization =
                `Bearer ${newAccessToken}`;

            return api(originalRequest);

        } catch (refreshError) {
            return Promise.reject(refreshError);
        }
    }
);

// Logout helper
const logout = () => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("managerDetails");
    localStorage.removeItem("tokenExpiration");

    window.location.href = "/login";
};

export default api;
