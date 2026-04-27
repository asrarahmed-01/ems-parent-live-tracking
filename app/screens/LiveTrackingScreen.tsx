import React, { useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import * as Location from 'expo-location';
import { getLatestLocation, sendTelemetry } from '../api';
import { StudentLocation, Student } from '../types';
import { useRoute } from '@react-navigation/native';

export default function LiveTrackingScreen() {
  const route = useRoute();
  const student = (route.params as { student: Student })?.student;

  const [location, setLocation] = useState<StudentLocation | null>(null);
  const mapRef = useRef<MapView | null>(null);

  // 📡 SEND REAL GPS TO BACKEND
  const startRealTracking = async () => {
    const { status } = await Location.requestForegroundPermissionsAsync();

    if (status !== 'granted') {
      console.log("Permission denied");
      return;
    }

    await Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.High,
        timeInterval: 3000,
        distanceInterval: 5,
      },
      async (loc) => {
        const { latitude, longitude } = loc.coords;

        console.log("REAL GPS:", latitude, longitude);

        // Send to backend
        await sendTelemetry("device-001", {
          latitude,
          longitude,
          battery_percentage: 80,
          timestamp: new Date().toISOString(),
        });
      }
    );
  };

  // 📍 FETCH FROM BACKEND
  const fetchLocation = async () => {
    if (!student?.id) return;

    const res = await getLatestLocation(student.id);

    console.log("BACKEND LOCATION:", res);

    if (res.success && res.data) {
      setLocation(res.data);
    }
  };

  useEffect(() => {
    startRealTracking(); // start sending real GPS
    fetchLocation();

    const interval = setInterval(fetchLocation, 3000);
    return () => clearInterval(interval);
  }, [student?.id]);

  if (!location) {
    return (
      <View style={styles.center}>
        <Text>Waiting for location...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <MapView
        style={styles.map}
        region={{
          latitude: Number(location.latitude),
          longitude: Number(location.longitude),
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        }}
      >
        <Marker
          key={location.timestamp}
          coordinate={{
            latitude: Number(location.latitude),
            longitude: Number(location.longitude),
          }}
          title={student?.fullName}
          description="Live Location"
        />
      </MapView>

      <View style={styles.info}>
        <Text>📍 {student?.fullName}</Text>
        <Text>🔋 {location.batteryPercentage}%</Text>
        <Text>
          ⏰ {new Date(location.timestamp).toLocaleTimeString()}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  info: {
    position: 'absolute',
    bottom: 30,
    left: 20,
    right: 20,
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 12,
    elevation: 5,
  },
});

