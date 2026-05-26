import React, { useMemo, useState } from 'react';
import { ActivityIndicator, SafeAreaView, StyleSheet, Text, TouchableOpacity, useColorScheme, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';
import HomeScreen from './src/screens/HomeScreen';
import WalletScreen from './src/screens/WalletScreen';
import EscrowScreen from './src/screens/EscrowScreen';
import ActivityScreen from './src/screens/ActivityScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import { securePayApi } from './src/services/api';
import { themes } from './src/theme';

const SESSION_KEY = 'securepay.mobile.session';
const THEME_KEY = 'securepay.mobile.theme';

const TABS = {
  home: 'home',
  wallet: 'wallet',
  escrow: 'escrow',
  activity: 'activity',
  profile: 'profile',
};

const TAB_ITEMS = [
  { key: TABS.home, label: 'Home' },
  { key: TABS.wallet, label: 'Carteira' },
  { key: TABS.escrow, label: 'Escrow' },
  { key: TABS.activity, label: 'Atividade' },
  { key: TABS.profile, label: 'Perfil' },
];

export default function App() {
  const systemScheme = useColorScheme();
  const [activeTab, setActiveTab] = useState(TABS.home);
  const [session, setSession] = useState(null);
  const [booting, setBooting] = useState(true);
  const [themeMode, setThemeMode] = useState(systemScheme === 'dark' ? 'dark' : 'light');
  const theme = themes[themeMode];
  const styles = useMemo(() => createStyles(theme), [theme]);

  React.useEffect(() => {
    let mounted = true;

    async function hydrateSession() {
      try {
        const storedTheme = await AsyncStorage.getItem(THEME_KEY);
        if (mounted && themes[storedTheme]) {
          setThemeMode(storedTheme);
        }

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

  async function toggleTheme() {
    const nextTheme = themeMode === 'dark' ? 'light' : 'dark';
    setThemeMode(nextTheme);
    await AsyncStorage.setItem(THEME_KEY, nextTheme);
  }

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
    if (activeTab === TABS.wallet) {
      return (
        <WalletScreen
          theme={theme}
          session={session}
          onRequireLogin={() => setActiveTab(TABS.profile)}
        />
      );
    }

    if (activeTab === TABS.escrow) {
      return (
        <EscrowScreen
          theme={theme}
          session={session}
          onRequireLogin={() => setActiveTab(TABS.profile)}
        />
      );
    }

    if (activeTab === TABS.activity) {
      return <ActivityScreen theme={theme} />;
    }

    if (activeTab === TABS.profile) {
      return (
        <ProfileScreen
          theme={theme}
          session={session}
          onLoggedIn={handleLoggedIn}
          onLogout={handleLogout}
        />
      );
    }

    return (
      <HomeScreen
        theme={theme}
        session={session}
        onNavigate={setActiveTab}
      />
    );
  }, [activeTab, session, theme]);

  if (booting) {
    return (
      <SafeAreaView style={styles.loadingArea}>
        <ActivityIndicator size="large" color={theme.primary} />
        <Text style={styles.loadingText}>A restaurar sessao...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style={theme.statusBar} />

      <View style={styles.header}>
        <View>
          <Text style={styles.eyebrow}>Escrow Angola</Text>
          <Text style={styles.title}>SecurePay</Text>
          <Text style={styles.subtitle}>Android e iOS com tema {themeMode === 'dark' ? 'escuro' : 'claro'}</Text>
        </View>
        <TouchableOpacity onPress={toggleTheme} style={styles.themeButton} activeOpacity={0.82}>
          <Text style={styles.themeButtonText}>{themeMode === 'dark' ? 'Claro' : 'Escuro'}</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.content}>{Screen}</View>

      <View style={styles.tabBar}>
        {TAB_ITEMS.map(tab => (
          <TabButton
            key={tab.key}
            styles={styles}
            label={tab.label}
            active={activeTab === tab.key}
            onPress={() => setActiveTab(tab.key)}
          />
        ))}
      </View>
    </SafeAreaView>
  );
}

function TabButton({ label, active, onPress, styles }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[styles.tabButton, active && styles.tabButtonActive]}
    >
      <Text style={[styles.tabButtonText, active && styles.tabButtonTextActive]}>{label}</Text>
    </TouchableOpacity>
  );
}

function createStyles(theme) {
  return StyleSheet.create({
  loadingArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.background,
    gap: 12,
  },
  loadingText: {
    color: theme.muted,
    fontWeight: '600',
  },
  safeArea: {
    flex: 1,
    backgroundColor: theme.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 14,
  },
  eyebrow: {
    color: theme.primary,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  title: {
    fontSize: 30,
    fontWeight: '900',
    color: theme.text,
  },
  subtitle: {
    fontSize: 13,
    color: theme.muted,
    marginTop: 2,
  },
  themeButton: {
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 9,
    backgroundColor: theme.surface,
  },
  themeButtonText: {
    color: theme.primary,
    fontWeight: '800',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  tabBar: {
    flexDirection: 'row',
    gap: 6,
    paddingHorizontal: 10,
    paddingTop: 8,
    paddingBottom: 20,
    borderTopWidth: 1,
    borderTopColor: theme.border,
    backgroundColor: theme.surface,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: theme.border,
    alignItems: 'center',
    backgroundColor: theme.surfaceAlt,
  },
  tabButtonActive: {
    borderColor: theme.primary,
    backgroundColor: theme.primary,
  },
  tabButtonText: {
    fontSize: 11,
    fontWeight: '700',
    color: theme.text,
  },
  tabButtonTextActive: {
    color: '#ffffff',
  },
});
}
