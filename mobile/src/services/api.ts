import axios, { InternalAxiosRequestConfig } from "axios";
import { router } from "expo-router";
import { clearTokens, getAccessToken, getRefreshToken, saveTokens } from "./tokenStorage";

const BASE_URL = "http://localhost:5000/api";

export const api = axios.create({ baseURL: BASE_URL, timeout: 10000 });

// 1. Request: attach the access token
api.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let refreshing: Promise<void> | null = null;

async function refreshTokens() {
  const refreshToken = await getRefreshToken();
  try {
    if (!refreshToken) throw new Error("No refresh token");
    // plain axios, so this call skips the interceptors
    const { data } = await axios.post(`${BASE_URL}/auth/refresh`, { refreshToken }, { timeout: 10000 });
    await saveTokens(data.accessToken, data.refreshToken);
  } catch (error) {
    // log out only if the session is really over, not when offline
    if (!refreshToken || (axios.isAxiosError(error) && error.response?.status === 401)) {
      await clearTokens();
      router.replace("/login");
    }
    throw error;
  }
}

// 2. Response: on 401, refresh once and retry
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error.config as (InternalAxiosRequestConfig & { _retry?: boolean }) | undefined;
    const isAuthCall = ["/auth/login", "/auth/register", "/auth/refresh", "/auth/logout"].includes(config?.url ?? "");

    if (error.response?.status !== 401 || !config || config._retry || isAuthCall) {
      throw error;
    }

    config._retry = true;
    // several failed requests share one refresh
    refreshing ??= refreshTokens().finally(() => (refreshing = null));
    await refreshing;
    return api(config);
  },
);