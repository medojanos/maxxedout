import Constants from "expo-constants";
import { useContext } from "react";
import { Context } from "./Provider";
import { getData, setData } from "./Storage";

let refreshPromise = null;

export class ApiError extends Error {
    constructor(message, status = 0) {
        super(message);
        this.status = status;
    }
}

export async function parseApiResponse(response) {
    if (response.status === 204) return null;

    let body = null;
    try {
        body = await response.json();
    } catch {
        if (response.ok) return null;
    }

    if (!response.ok) {
        throw new ApiError(body?.error || body?.message || "Request failed", response.status);
    }

    return body;
}

export default function useApiFetch() {
    const { Logout, setRefreshToken, setAccessToken } = useContext(Context);

    return async (endpoint, options = {}) => {
        const accessToken = await getData("access_token");
        const apiUrl = Constants.expoConfig.extra.API_URL;

        const makeRequest = token => fetch(apiUrl + endpoint, {
            ...options,
            headers: {
                ...(options.headers),
                Authorization: token,
                "Content-Type": "application/json",
            },
        }).catch(() => {
            throw new ApiError("Network error");
        });

        let response = await makeRequest(accessToken);

        if (response.status === 401) {
            const latestAccessToken = await getData("access_token");
            if (latestAccessToken && latestAccessToken !== accessToken) {
                response = await makeRequest(latestAccessToken);
            }

            if (response.status === 401) {
                if (!refreshPromise) {
                    refreshPromise = (async () => {
                        const refreshToken = await getData("refresh_token");
                        if (!refreshToken) {
                            Logout();
                            throw new ApiError("Invalid credentials", 401);
                        }

                        let refreshResponse;
                        try {
                            refreshResponse = await fetch(apiUrl + "/auth/refresh", {
                                method: "POST",
                                headers: {
                                    Authorization: refreshToken,
                                    "Content-Type": "application/json",
                                },
                            });
                        } catch {
                            throw new ApiError("Network error");
                        }

                        let refreshData;
                        try {
                            refreshData = await parseApiResponse(refreshResponse);
                        } catch (error) {
                            if (error.status === 400 || error.status === 401) Logout();
                            throw error;
                        }

                        const tokens = refreshData?.data;
                        if (
                            typeof tokens?.refresh_token !== "string" ||
                            typeof tokens?.access_token !== "string"
                        ) {
                            throw new ApiError("Token refresh response did not contain valid tokens", 500);
                        }

                        await Promise.all([
                            setData("refresh_token", tokens.refresh_token),
                            setData("access_token", tokens.access_token),
                        ]);
                        setRefreshToken(tokens.refresh_token);
                        setAccessToken(tokens.access_token);
                        return tokens.access_token;
                    })();
                }

                const currentRefreshPromise = refreshPromise;
                let newAccessToken;
                try {
                    newAccessToken = await currentRefreshPromise;
                } finally {
                    if (refreshPromise === currentRefreshPromise) refreshPromise = null;
                }

                response = await makeRequest(newAccessToken);
            }
        }

        if (response.status === 401) Logout();
        return parseApiResponse(response);
    };
}