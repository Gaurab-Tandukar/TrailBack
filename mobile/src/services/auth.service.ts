import axios from "axios";
import { api } from "./api";
import { clearTokens, getRefreshToken, saveTokens } from "./tokenStorage";

export type RegisterInput = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phone?: string;
};

// helper method to help with errors
function toError(error: unknown) {
  if (!axios.isAxiosError(error)) return error as Error;
  const data = error.response?.data;
  return new Error(
    data?.error ?? data?.errors?.[0]?.message ?? "Cannot reach the server",
  );
}

export async function register(input: RegisterInput) {
  try {
    const { data } = await api.post("/auth/register", input);
    return data;
  } catch (error) {
    throw toError(error);
  }
}

export async function login(email: string, password: string) {
  try {
    const { data } = await api.post("/auth/login", { email, password });
    await saveTokens(data.accessToken, data.refreshToken);
    return data.user;
  } catch (error) {
    throw toError(error);
  }
}

export async function logout() {
  try {
    const refreshToken = await getRefreshToken();
    if (refreshToken) await api.post("/auth/logout", { refreshToken });
  } catch {
    // offline: still log out on this phone
  } finally {
    await clearTokens();
  }
}
