import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

function hideSplashSafe() {
  try {
    const SplashScreen = require('expo-splash-screen');
    if (SplashScreen?.hideAsync) {
      SplashScreen.hideAsync().catch(() => {});
    }
  } catch {
    // Ignore when splash module is unavailable
  }
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

class RootErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || 'Terjadi kesalahan sistem tak terduga.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('[MedRescue RootErrorBoundary]:', error);
  }

  handleRetry = () => {
    this.setState({ hasError: false, errorMessage: '' });
  };

  render() {
    if (this.state.hasError) {
      return (
        <View style={styles.errorContainer}>
          <Text style={styles.errorIcon}>🚑⚠️</Text>
          <Text style={styles.errorTitle}>MedRescue LBS — Mode Pemulihan</Text>
          <Text style={styles.errorDetail}>{this.state.errorMessage}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={this.handleRetry}>
            <Text style={styles.retryButtonText}>🔄 Muat Ulang Aplikasi</Text>
          </TouchableOpacity>
        </View>
      );
    }
    return this.props.children;
  }
}

function SafeAppRoot() {
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    hideSplashSafe();
  }, []);

  const { HomeScreenComponent, loadError } = React.useMemo(() => {
    try {
      const mod = require('./src/screens/EmergencyHomeScreen');
      return {
        HomeScreenComponent: mod.EmergencyHomeScreen as React.ComponentType,
        loadError: null as string | null,
      };
    } catch (err: any) {
      return {
        HomeScreenComponent: null,
        loadError: (err?.message || 'Gagal memuat modul utama aplikasi.') as string,
      };
    }
  }, [retryKey]);

  if (loadError || !HomeScreenComponent) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorIcon}>🚑⚠️</Text>
        <Text style={styles.errorTitle}>MedRescue LBS — Gagal Memuat Modul</Text>
        <Text style={styles.errorDetail}>{loadError || 'Komponen utama tidak ditemukan.'}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={() => setRetryKey((k) => k + 1)}>
          <Text style={styles.retryButtonText}>🔄 Coba Lagi</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return <HomeScreenComponent />;
}

export default function App() {
  return (
    <SafeAreaProvider>
      <RootErrorBoundary>
        <SafeAppRoot />
      </RootErrorBoundary>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  errorContainer: {
    flex: 1,
    backgroundColor: '#7F1D1D',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  errorIcon: {
    fontSize: 44,
    marginBottom: 12,
  },
  errorTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 8,
  },
  errorDetail: {
    color: '#FECACA',
    fontSize: 13,
    textAlign: 'center',
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
  },
  retryButtonText: {
    color: '#7F1D1D',
    fontWeight: '800',
    fontSize: 14,
  },
});
