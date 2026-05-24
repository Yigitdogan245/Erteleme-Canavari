// utils/storage.ts
import AsyncStorage from '@react-native-async-storage/async-storage';

const LOGGED_IN_USER_KEY = '@ertelemecanavari_current_user';

// Giriş yapan kullanıcının adını yerelde sakla
export const setLocalUser = async (username: string) => {
    await AsyncStorage.setItem(LOGGED_IN_USER_KEY, username);
};

// Yerelde kayıtlı kullanıcıyı getir (Giriş kontrolü için)
export const getLocalUser = async () => {
    return await AsyncStorage.getItem(LOGGED_IN_USER_KEY);
};

// Oturumu kapat (Çıkış yapıldığında)
export const removeLocalUser = async () => {
    await AsyncStorage.removeItem(LOGGED_IN_USER_KEY);
};

export class addTask {
}