import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { getStudents } from '../api';
import { Student, User } from '../types';

export default function StudentsScreen() {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const user = route.params?.user as User | undefined;

  useEffect(() => {
    const loadStudents = async () => {
  try {
    console.log("Fetching students...");

    const res = await getStudents(user?.id || '');

    console.log("API RESPONSE:", res);

    if (res.success) {
      setStudents(res.data || []);
    } else {
      console.log("API ERROR:", res.message);
    }
  } catch (err) {
    console.error("FETCH ERROR:", err);
  } finally {
    setLoading(false);
  }
};

    if (user) loadStudents();
  }, [user]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={students}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => navigation.navigate('LiveTracking', { student: item })}
          >
            <Text style={styles.name}>{item.fullName}</Text>
            <Text style={styles.school}>{item.school.name}</Text>
            <Text style={styles.device}>
              Device: {item.devices[0]?.name || 'No device'}
            </Text>
          </TouchableOpacity>
        )}
        ListEmptyComponent={<Text style={styles.empty}>No students found</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 15, backgroundColor: '#f8f9fa' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  card: {
    backgroundColor: '#fff',
    padding: 20,
    marginBottom: 12,
    borderRadius: 12,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
  },
  name: { fontSize: 19, fontWeight: '600' },
  school: { color: '#555', marginTop: 6, fontSize: 15 },
  device: { color: '#007AFF', marginTop: 10, fontSize: 14 },
  empty: { textAlign: 'center', marginTop: 50, color: '#888' },
});