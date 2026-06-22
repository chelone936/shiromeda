import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const useSecureStore = Platform.OS !== 'web';

async function getItem(key: string): Promise<string | null> {
  try {
    if (useSecureStore && (await SecureStore.isAvailableAsync())) {
      return SecureStore.getItemAsync(key);
    }
    return AsyncStorage.getItem(key);
  } catch {
    return AsyncStorage.getItem(key);
  }
}

async function setItem(key: string, value: string): Promise<void> {
  try {
    if (useSecureStore && (await SecureStore.isAvailableAsync())) {
      await SecureStore.setItemAsync(key, value);
      return;
    }
    await AsyncStorage.setItem(key, value);
  } catch {
    await AsyncStorage.setItem(key, value);
  }
}

async function deleteItem(key: string): Promise<void> {
  try {
    if (useSecureStore && (await SecureStore.isAvailableAsync())) {
      await SecureStore.deleteItemAsync(key);
    }
    await AsyncStorage.removeItem(key);
  } catch {
    await AsyncStorage.removeItem(key);
  }
}

export const tokenStorage = {
  getItem,
  setItem,
  deleteItem,
  async clearTokens(): Promise<void> {
    await Promise.all([deleteItem('access_token'), deleteItem('refresh_token')]);
  },
  async setTokens(access: string, refresh: string): Promise<void> {
    await Promise.all([setItem('access_token', access), setItem('refresh_token', refresh)]);
  },
  getAccessToken(): Promise<string | null> {
    return getItem('access_token');
  },
  getRefreshToken(): Promise<string | null> {
    return getItem('refresh_token');
  },
};
