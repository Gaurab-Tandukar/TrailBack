import * as SecureStore from "expo-secure-store";

const REFRESH_KEY = "refreshToken";
let accessToken: string | null = null;

export async function saveTokens(access: string, refresh: string) {
  accessToken = access;
  await SecureStore.setItemAsync(REFRESH_KEY, refresh);
}

export const getAccessToken = () => accessToken;

export const getRefreshToken = () => SecureStore.getItemAsync(REFRESH_KEY);

export async function clearTokens() {
    accessToken = null;
    await SecureStore.deleteItemAsync(REFRESH_KEY);
}