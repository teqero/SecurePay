import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import LoginScreen from './LoginScreen';
import { getRoleLabel, radius, spacing } from '../theme';

const securityItems = [
  ['PIN de pagamento', 'Ativo'],
  ['Biometria', 'Preparada'],
  ['Dispositivos', '1 sessão ativa'],
  ['KYC', 'Aprovado'],
];

export default function ProfileScreen({ theme, session, onLoggedIn, onLogout }) {
  const styles = useMemo(() => createStyles(theme), [theme]);

  if (!session) {
    return (
      <ScrollView contentContainerStyle={styles.wrapper} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <Text style={styles.kicker}>Conta protegida</Text>
          <Text style={styles.title}>Entre para gerir carteira, escrows, KYC e limites.</Text>
        </View>
        <LoginScreen theme={theme} onLoggedIn={onLoggedIn} />
      </ScrollView>
    );
  }

  const user = session.user || {};

  return (
    <ScrollView contentContainerStyle={styles.wrapper} showsVerticalScrollIndicator={false}>
      <View style={styles.profileCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{String(user.firstName || 'S').slice(0, 1)}</Text>
        </View>
        <Text style={styles.name}>{user.firstName} {user.lastName}</Text>
        <Text style={styles.role}>{getRoleLabel(user.role)} · {user.email}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Segurança e verificação</Text>
        {securityItems.map(([label, value]) => (
          <View key={label} style={styles.row}>
            <Text style={styles.rowLabel}>{label}</Text>
            <Text style={styles.rowValue}>{value}</Text>
          </View>
        ))}
      </View>

      {user.role === 'admin' ? (
        <View style={styles.adminCard}>
          <Text style={styles.sectionTitle}>Workspace administrativo</Text>
          <Text style={styles.description}>
            Aprovação manual, risco, disputas e gateways ficam centralizados no painel web administrativo.
          </Text>
          <View style={styles.adminGrid}>
            <Badge label="Risco" styles={styles} />
            <Badge label="KYC" styles={styles} />
            <Badge label="Disputas" styles={styles} />
          </View>
        </View>
      ) : null}

      <TouchableOpacity style={styles.logoutButton} onPress={onLogout}>
        <Text style={styles.logoutText}>Terminar sessão</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

function Badge({ label, styles }) {
  return (
    <View style={styles.badge}>
      <Text style={styles.badgeText}>{label}</Text>
    </View>
  );
}

function createStyles(theme) {
  return StyleSheet.create({
    wrapper: {
      gap: spacing.lg,
      paddingBottom: spacing.xl,
    },
    hero: {
      borderRadius: radius.xl,
      padding: spacing.xl,
      backgroundColor: theme.card,
      borderWidth: 1,
      borderColor: theme.border,
      gap: spacing.sm,
    },
    kicker: {
      color: theme.primary,
      fontWeight: '900',
      fontSize: 12,
      letterSpacing: 1,
      textTransform: 'uppercase',
    },
    title: {
      color: theme.text,
      fontSize: 23,
      fontWeight: '900',
      lineHeight: 30,
    },
    profileCard: {
      borderRadius: radius.xl,
      padding: spacing.xl,
      alignItems: 'center',
      backgroundColor: theme.card,
      borderWidth: 1,
      borderColor: theme.border,
      gap: spacing.sm,
    },
    avatar: {
      width: 72,
      height: 72,
      borderRadius: 36,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.primary,
    },
    avatarText: {
      color: '#ffffff',
      fontSize: 28,
      fontWeight: '900',
    },
    name: {
      color: theme.text,
      fontSize: 22,
      fontWeight: '900',
      textTransform: 'capitalize',
    },
    role: {
      color: theme.muted,
      textAlign: 'center',
    },
    card: {
      borderRadius: radius.lg,
      padding: spacing.lg,
      backgroundColor: theme.card,
      borderWidth: 1,
      borderColor: theme.border,
      gap: spacing.sm,
    },
    adminCard: {
      borderRadius: radius.lg,
      padding: spacing.lg,
      backgroundColor: theme.surfaceAlt,
      borderWidth: 1,
      borderColor: theme.border,
      gap: spacing.md,
    },
    sectionTitle: {
      color: theme.text,
      fontSize: 16,
      fontWeight: '900',
    },
    row: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: spacing.md,
      borderTopWidth: 1,
      borderTopColor: theme.border,
    },
    rowLabel: {
      color: theme.text,
      fontWeight: '800',
    },
    rowValue: {
      color: theme.success,
      fontWeight: '900',
      fontSize: 12,
    },
    description: {
      color: theme.muted,
      lineHeight: 20,
    },
    adminGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: spacing.sm,
    },
    badge: {
      borderRadius: radius.pill,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      backgroundColor: theme.card,
      borderWidth: 1,
      borderColor: theme.border,
    },
    badgeText: {
      color: theme.text,
      fontWeight: '800',
      fontSize: 12,
    },
    logoutButton: {
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: theme.danger,
      paddingVertical: spacing.md,
      alignItems: 'center',
    },
    logoutText: {
      color: theme.danger,
      fontWeight: '900',
    },
  });
}
