import React, { useMemo, useState } from 'react';
import { SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import HomeScreen from './src/screens/HomeScreen';
import LoginScreen from './src/screens/LoginScreen';
import ApiScreen from './src/screens/ApiScreen';

const TABS = {
  home: 'home',
  login: 'login',
  api: 'api',
};

export default function App() {
  const [activeTab, setActiveTab] = useState(TABS.home);
  const [session, setSession] = useState(null);

  const Screen = useMemo(() => {
    if (activeTab === TABS.login) {
      return (
        <LoginScreen
          onLoggedIn={(payload) => {
            setSession(payload);
            setActiveTab(TABS.home);
          }}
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
        onLogout={() => setSession(null)}
      />
    );
  }, [activeTab, session]);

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
