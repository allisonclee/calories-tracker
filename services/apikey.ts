import * as SecureStore from 'expo-secure-store';

const KEY = 'anthropic_api_key';

export async function getApiKey(): Promise<string | null> {
  return SecureStore.getItemAsync(KEY);
}

export async function setApiKey(apiKey: string): Promise<void> {
  await SecureStore.setItemAsync(KEY, apiKey);
}

export async function clearApiKey(): Promise<void> {
  await SecureStore.deleteItemAsync(KEY);
}

export async function hasApiKey(): Promise<boolean> {
  const key = await SecureStore.getItemAsync(KEY);
  return !!key;
}
