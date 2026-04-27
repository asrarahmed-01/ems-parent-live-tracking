import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';

// Correct import paths and exact file names
import LoginScreen from './app/screens/LoginScreen';
import StudentsScreen from './app/screens/StudentScreen';     // ← You named it StudentScreen (not StudentsScreen)
import LiveTrackingScreen from './app/screens/LiveTrackingScreen';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Stack.Navigator 
          initialRouteName="Login" 
          screenOptions={{ headerShown: true }}
        >
          <Stack.Screen 
            name="Login" 
            component={LoginScreen} 
            options={{ title: 'EMS Parent Login' }} 
          />
          <Stack.Screen 
            name="Students" 
            component={StudentsScreen} 
            options={{ title: 'My Children' }} 
          />
          <Stack.Screen 
            name="LiveTracking" 
            component={LiveTrackingScreen} 
            options={{ title: 'Live Tracking' }} 
          />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}