export interface User {
  id: string;
  email: string;
  role: "PARENT" | "ADMIN" | "SCHOOL";
  explicitConsentSigned: boolean;
}

export interface Student {
  id: string;
  fullName: string; // ✅ FIXED
  school: { id: string; name: string };
  devices: Array<{ id: string; name: string }>;
}

export interface StudentLocation {
  studentId: string;
  latitude: number;
  longitude: number;
  batteryPercentage: number;
  timestamp: string;        // ISO UTC string
}

export interface LocationHistoryPoint {
  id: string;
  deviceId: string;
  studentId: string;
  latitude: number;
  longitude: number;
  batteryPercentage: number;
  timestamp: string;
  createdAt: string;
}

export interface GeofenceRequest {
  zone_name: string;
  coordinates: Array<{ latitude: number | string; longitude: number | string }>;
}