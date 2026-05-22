import React, { useMemo, useState } from 'react';
import { ActivityIndicator, SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';
import HomeScreen from './src/screens/HomeScreen';
import LoginScreen from './src/screens/LoginScreen';
import ApiScreen from './src/screens/ApiScreen';
import { securePayApi } from './src/services/api';

const SESSION_KEY = 'securepay.mobile.session';

const TABS = {
  home: 'home',
  login: 'login',
  api: 'api',
};

export default function App() {
  const [activeTab, setActiveTab] = useState(TABS.home);
  const [session, setSession] = useState(null);
  const [booting, setBooting] = useState(true);

  React.useEffect(() => {
    let mounted = true;

    async function hydrateSession() {
      try {
        const storedSession = await AsyncStorage.getItem(SESSION_KEY);
        if (!storedSession || !mounted) {
          return;
        }

        const parsedSession = JSON.parse(storedSession);
        const token = parsedSession?.token;

        if (!token) {
          await AsyncStorage.removeItem(SESSION_KEY);
          return;
        }

        const verifyResponse = await securePayApi.verify(token);
        if (!mounted) {
          return;
        }

        setSession({
          ...parsedSession,
          user: verifyResponse.user || parsedSession.user,
        });
      } catch (error) {
        await AsyncStorage.removeItem(SESSION_KEY);
      } finally {
        if (mounted) {
          setBooting(false);
        }
      }
    }

    hydrateSession();

    return () => {
      mounted = false;
    };
  }, []);

  async function handleLoggedIn(payload) {
    setSession(payload);
    setActiveTab(TABS.home);
    await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(payload));
  }

  async function handleLogout() {
    setSession(null);
    await AsyncStorage.removeItem(SESSION_KEY);
  }

  const Screen = useMemo(() => {
    if (activeTab === TABS.login) {
      return (
        <LoginScreen
          onLoggedIn={handleLoggedIn}
        />
      );
    }

    if (activeTab === TABS.api) {
      return <ApiScreen />;
    }

    return (
      <HomeScreen
        session={session}
        onGoToLogin={() => setActiveTab(TABS.login)}
        onLogout={handleLogout}
      />
    );
  }, [activeTab, session]);

  if (booting) {
    return (
      <SafeAreaView style={styles.loadingArea}>
        <ActivityIndicator size="large" color="#0d4fdd" />
        <Text style={styles.loadingText}>A restaurar sessao...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="dark" />

      <View style={styles.header}>
        <Text style={styles.title}>SecurePay Mobile</Text>
        <Text style={styles.subtitle}>Android e iOS</Text>
      </View>

      <View style={styles.content}>{Screen}</View>

      <View style={styles.tabBar}>
        <TabButton
          label="Home"
          active={activeTab === TABS.home}
          onPress={() => setActiveTab(TABS.home)}
        />
        <TabButton
          label="Login"
          active={activeTab === TABS.login}
          onPress={() => setActiveTab(TABS.login)}
        />
        <TabButton
          label="API"
          active={activeTab === TABS.api}
          onPress={() => setActiveTab(TABS.api)}
        />
      </View>
    </SafeAreaView>
  );
}

function TabButton({ label, active, onPress }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[styles.tabButton, active && styles.tabButtonActive]}
    >
      <Text style={[styles.tabButtonText, active && styles.tabButtonTextActive]}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  loadingArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f5f7fa',
    gap: 12,
  },
  loadingText: {
    color: '#284067',
    fontWeight: '600',
  },
  safeArea: {
    flex: 1,
    backgroundColor: '#f5f7fa',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: '#0b1c3d',
  },
  subtitle: {
    fontSize: 13,
    color: '#4c5970',
    marginTop: 2,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  tabBar: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 12,
    paddingTop: 8,
    paddingBottom: 20,
    borderTopWidth: 1,
    borderTopColor: '#d9deea',
    backgroundColor: '#ffffff',
  },
  tabButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#d9deea',
    alignItems: 'center',
    backgroundColor: '#f8faff',
  },
  tabButtonActive: {
    borderColor: '#0d4fdd',
    backgroundColor: '#0d4fdd',
  },
  tabButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0b1c3d',
  },
  tabButtonTextActive: {
    color: '#ffffff',
  },
});
