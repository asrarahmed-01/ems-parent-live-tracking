import axios, { AxiosError } from 'axios';
import * as SecureStore from 'expo-secure-store';
import {
  User,
  Student,
  StudentLocation,
} from './types';
import { BASE_URL, MOCK_MODE as GLOBAL_MOCK_MODE, TOKEN_KEY as CFG_TOKEN_KEY } from './config';

const MOCK_MODE = GLOBAL_MOCK_MODE;
const TOKEN_KEY = CFG_TOKEN_KEY;

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 20000,
});

// ---------- AUTH HELPERS ----------
export const setAuthToken = async (token: string) => {
  await SecureStore.setItemAsync(TOKEN_KEY, token);
};

export const getAuthToken = async (): Promise<string | null> => {
  return SecureStore.getItemAsync(TOKEN_KEY);
};

export const clearAuthToken = async () => {
  await SecureStore.deleteItemAsync(TOKEN_KEY);
};

// ---------- ERROR HANDLER ----------
type SuccessEnvelope<T> = { success: true; data?: T };
type ErrorEnvelope = { success: false; message: string };

function toError(err: unknown): ErrorEnvelope {
  if ((err as AxiosError)?.isAxiosError) {
    const e = err as AxiosError;
    return {
      success: false,
      message: (e.response?.data as any)?.message || e.message,
    };
  }
  return { success: false, message: 'Unknown error' };
}

// ---------- LOGIN ----------
export const login = async (
  email: string,
  password: string
): Promise<SuccessEnvelope<{ token: string; user: User }> | ErrorEnvelope> => {
  try {
    const res = await api.post('/auth/login', { email, password });
    const data = res.data;

    if (data.success && data.data?.token) {
      await setAuthToken(data.data.token);
    }

    return data;
  } catch (err) {
    return toError(err);
  }
};

// ---------- GET STUDENTS ----------
export const getStudents = async (
  parentId: string
): Promise<SuccessEnvelope<Student[]> | ErrorEnvelope> => {
  try {
    const token = await getAuthToken();

    const res = await api.get(`/parents/${parentId}/students`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return res.data;
  } catch (err) {
    return toError(err);
  }
};

// ---------- GET LIVE LOCATION ----------
export const getLatestLocation = async (
  studentId: string
): Promise<SuccessEnvelope<StudentLocation | null> | ErrorEnvelope> => {
  try {
    const token = await getAuthToken();

    const res = await api.get(`/students/${studentId}/location/latest`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return res.data;
  } catch (err) {
    return toError(err);
  }
};

export const sendTelemetry = async (
  deviceId: string,
  data: {
    latitude: number;
    longitude: number;
    battery_percentage: number;
    timestamp: string;
  }
) => {
  try {
    const res = await api.post(
      `/devices/${deviceId}/telemetry`,
      data,
      {
        headers: {
          "x-device-token": "rdemo-device-token", // 🔑 IMPORTANT
        },
      }
    );

    return res.data;
  } catch (err) {
    console.log("Telemetry error:", err);
  }
};