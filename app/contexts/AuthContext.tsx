import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import * as SecureStore from 'expo-secure-store';
import { User } from '../types';
import { login as apiLogin, clearAuthToken, setAuthToken, getAuthToken } from '../api';
import { USER_STORAGE_KEY } from '../config';

type AuthContextShape = {
  user: User | null;
  signingIn: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextShape | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  useEffect(() => {
    // hydrate user from secure store if available
    (async () => {
      try {
        const token = await getAuthToken();
        if (!token) return;
        const uStr = await SecureStore.getItemAsync(USER_STORAGE_KEY);
        if (uStr) setUser(JSON.parse(uStr) as User);
      } catch (e) {
        // ignore
      }
    })();
  }, []);

  const login = async (email: string, password: string) => {
    setSigningIn(true);
    try {
      const res = await apiLogin(email, password);
      if (res && (res as any).success) {
        const data = (res as any).data;
        if (data?.user) {
          setUser(data.user as User);
          await SecureStore.setItemAsync(USER_STORAGE_KEY, JSON.stringify(data.user));
        }
        setSigningIn(false);
        return true;
      }
      setSigningIn(false);
      return false;
    } catch (e) {
      setSigningIn(false);
      return false;
    }
  };

  const logout = async () => {
    setUser(null);
    await SecureStore.deleteItemAsync(USER_STORAGE_KEY);
    await clearAuthToken();
  };

  return (
    <AuthContext.Provider value={{ user, signingIn, login, logout }}>{children}</AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextShape => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
