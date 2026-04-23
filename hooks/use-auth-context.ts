import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface AuthUser {
  id: string;
  email: string | null;
  authMethod: 'guest' | 'email';
  createdAt: string;
}

export interface AuthContextType {
  user: AuthUser | null;
  isLoading: boolean;
  isLoggedIn: boolean;
  loginAsGuest: () => Promise<void>;
  loginWithEmail: (email: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AUTH_STORAGE_KEY = 'auth_user';

const generateUUID = () => {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
};

export function useAuthContext() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Initialize auth on mount
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const storedUser = await AsyncStorage.getItem(AUTH_STORAGE_KEY);
        if (storedUser) {
          setUser(JSON.parse(storedUser));
        }
      } catch (error) {
        console.error('Failed to initialize auth:', error);
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();
  }, []);

  const loginAsGuest = async () => {
    try {
      const guestUser: AuthUser = {
        id: generateUUID(),
        email: null,
        authMethod: 'guest',
        createdAt: new Date().toISOString(),
      };
      await AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(guestUser));
      setUser(guestUser);
    } catch (error) {
      console.error('Failed to login as guest:', error);
      throw error;
    }
  };

  const loginWithEmail = async (email: string) => {
    try {
      const emailUser: AuthUser = {
        id: generateUUID(),
        email,
        authMethod: 'email',
        createdAt: new Date().toISOString(),
      };
      await AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(emailUser));
      setUser(emailUser);
    } catch (error) {
      console.error('Failed to login with email:', error);
      throw error;
    }
  };

  const logout = async () => {
    try {
      await AsyncStorage.removeItem(AUTH_STORAGE_KEY);
      setUser(null);
    } catch (error) {
      console.error('Failed to logout:', error);
      throw error;
    }
  };

  return {
    user,
    isLoading,
    isLoggedIn: user !== null,
    loginAsGuest,
    loginWithEmail,
    logout,
  };
}
