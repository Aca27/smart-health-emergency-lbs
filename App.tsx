import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { EmergencyHomeScreen } from './src/screens/EmergencyHomeScreen';

export default function App() {
  return (
    <SafeAreaProvider>
      <EmergencyHomeScreen />
    </SafeAreaProvider>
  );
}
