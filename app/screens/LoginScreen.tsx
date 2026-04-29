import React, { useState } from 'react';
import { View, Text, TextInput, Button, Alert, StyleSheet, ActivityIndicator } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { login } from '../api';
import { User } from '../types';

export default function LoginScreen() {
  const [email, setEmail] = useState('parent@example.com');
  const [password, setPassword] = useState('parent123');
  const [loading, setLoading] = useState(false);
  const navigation = useNavigation<any>();

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please enter email and password');
      return;
    }

    setLoading(true);

    try {
      const res = await login(email, password);

      if (res.success && res.data?.user) {
        navigation.replace('Students', { user: res.data.user });
      } else {
        const errorMessage = !res.success && 'message' in res ? res.message : 'Invalid credentials';
        Alert.alert('Login Failed', errorMessage);
      }
    } catch (err: any) {
      Alert.alert('Error', err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>EMS Parent Portal</Text>
      <Text style={styles.subtitle}>Live Student Tracking</Text>

      <TextInput
        style={styles.input}
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
      />

      <TextInput
        style={styles.input}
        placeholder="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      <Button 
        title={loading ? "Logging in..." : "Login as Parent"} 
        onPress={handleLogin} 
        disabled={loading}
      />

      {loading && <ActivityIndicator style={{ marginTop: 20 }} color="#007AFF" />}

      <Text style={styles.note}>
        Demo Mode Active{'\n'}
        Email: parent@demo.com{'\n'}
        Password: demo123
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 25,
    backgroundColor: '#f8f9fa',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
    color: '#1c2526',
  },
  subtitle: {
    fontSize: 18,
    textAlign: 'center',
    color: '#666',
    marginBottom: 40,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 15,
    marginBottom: 15,
    borderRadius: 10,
    backgroundColor: '#fff',
    fontSize: 16,
  },
  note: {
    marginTop: 30,
    textAlign: 'center',
    color: '#666',
    fontSize: 13,
    lineHeight: 20,
  },
});