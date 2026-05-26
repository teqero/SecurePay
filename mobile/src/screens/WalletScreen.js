import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { formatKwanza, radius, spacing } from '../theme';

const linkedAccounts = [
  { id: 'bai', name: 'BAI Conta Escrow', status: 'Ligada', tone: 'success' },
  { id: 'emis', name: 'EMIS / Multicaixa', status: 'Pronta', tone: 'info' },
  { id: 'mobile', name: 'Mobile money', status: 'Configurar', tone: 'warning' },
];

const movements = [
  { id: 'm1', title: 'Pagamento protegido recebido', amount: 125000, status: 'Em escrow' },
  { id: 'm2', title: 'Taxa SecurePay', amount: -12500, status: 'Calculada' },
  { id: 'm3', title: 'Depósito por referência', amount: 85000, status: 'Confirmado' },
];

export default function WalletScreen({ theme, session, onRequireLogin }) {
  const styles = useMemo(() => createStyles(theme), [theme]);
  const isAuthenticated = Boolean(session);

  return (
    <ScrollView contentContainerStyle={styles.wrapper} showsVerticalScrollIndicator={false}>
      <View style={styles.balanceCard}>
        <Text style={styles.kicker}>Carteira SecurePay</Text>
        <Text style={styles.balance}>{formatKwanza(isAuthenticated ? 450000 : 0)}</Text>
        <Text style={styles.balanceCaption}>
          {isAuthenticated ? 'Saldo protegido e disponível para operações.' : 'Entre para ver saldo, limites e contas ligadas.'}
        </Text>
        <View style={styles.actionsRow}>
          <ActionButton label="Depositar" styles={styles} disabled={!isAuthenticated} onPress={onRequireLogin} />
          <ActionButton label="Transferir" styles={styles} disabled={!isAuthenticated} onPress={onRequireLogin} />
        </View>
      </View>

      <View style={styles.grid}>
        <MetricCard label="Em escrow" value={formatKwanza(325000)} theme={theme} />
        <MetricCard label="Disponível" value={formatKwanza(isAuthenticated ? 125000 : 0)} theme={theme} />
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Contas e rails locais</Text>
        {linkedAccounts.map(account => (
          <View key={account.id} style={styles.listItem}>
            <View>
              <Text style={styles.itemTitle}>{account.name}</Text>
              <Text style={styles.itemMeta}>Preparado para reconciliação AOA</Text>
            </View>
            <Text style={[styles.status, styles[account.tone]]}>{account.status}</Text>
          </View>
        ))}
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Movimentos recentes</Text>
        {movements.map(item => (
          <View key={item.id} style={styles.listItem}>
            <View style={styles.itemContent}>
              <Text style={styles.itemTitle}>{item.title}</Text>
              <Text style={styles.itemMeta}>{item.status}</Text>
            </View>
            <Text style={[styles.amount, item.amount < 0 && styles.amountNegative]}>
              {item.amount < 0 ? '-' : '+'}{formatKwanza(Math.abs(item.amount))}
            </Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

function ActionButton({ label, styles, disabled, onPress }) {
  return (
    <TouchableOpacity style={[styles.actionButton, disabled && styles.actionDisabled]} onPress={onPress}>
      <Text style={styles.actionText}>{label}</Text>
    </TouchableOpacity>
  );
}

function MetricCard({ label, value, theme }) {
  const styles = useMemo(() => createStyles(theme), [theme]);
  return (
    <View style={styles.metricCard}>
      <Text style={styles.metricLabel}>{label}</Text>
      <Text style={styles.metricValue}>{value}</Text>
    </View>
  );
}

function createStyles(theme) {
  return StyleSheet.create({
    wrapper: {
      gap: spacing.lg,
      paddingBottom: spacing.xl,
    },
    balanceCard: {
      borderRadius: radius.xl,
      padding: spacing.xl,
      backgroundColor: theme.mode === 'dark' ? '#071026' : '#0b1c3d',
      borderWidth: 1,
      borderColor: theme.mode === 'dark' ? '#23477a' : '#17356d',
      gap: spacing.sm,
    },
    kicker: {
      color: theme.primary,
      fontSize: 12,
      fontWeight: '900',
      letterSpacing: 1,
      textTransform: 'uppercase',
    },
    balance: {
      color: '#ffffff',
      fontSize: 34,
      fontWeight: '900',
    },
    balanceCaption: {
      color: '#cfe0ff',
      lineHeight: 20,
    },
    actionsRow: {
      flexDirection: 'row',
      gap: spacing.sm,
      marginTop: spacing.md,
    },
    actionButton: {
      flex: 1,
      borderRadius: radius.md,
      backgroundColor: theme.primary,
      paddingVertical: spacing.md,
      alignItems: 'center',
    },
    actionDisabled: {
      opacity: 0.72,
    },
    actionText: {
      color: '#ffffff',
      fontWeight: '800',
    },
    grid: {
      flexDirection: 'row',
      gap: spacing.sm,
    },
    metricCard: {
      flex: 1,
      borderRadius: radius.lg,
      padding: spacing.lg,
      backgroundColor: theme.card,
      borderWidth: 1,
      borderColor: theme.border,
    },
    metricLabel: {
      color: theme.muted,
      fontSize: 12,
    },
    metricValue: {
      color: theme.text,
      fontSize: 17,
      fontWeight: '900',
      marginTop: spacing.sm,
    },
    card: {
      borderRadius: radius.lg,
      backgroundColor: theme.card,
      borderWidth: 1,
      borderColor: theme.border,
      padding: spacing.lg,
      gap: spacing.sm,
    },
    sectionTitle: {
      color: theme.text,
      fontSize: 16,
      fontWeight: '900',
      marginBottom: spacing.xs,
    },
    listItem: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: spacing.md,
      paddingVertical: spacing.md,
      borderTopWidth: 1,
      borderTopColor: theme.border,
    },
    itemContent: {
      flex: 1,
    },
    itemTitle: {
      color: theme.text,
      fontWeight: '800',
    },
    itemMeta: {
      color: theme.muted,
      fontSize: 12,
      marginTop: spacing.xs,
    },
    status: {
      fontSize: 12,
      fontWeight: '900',
    },
    success: {
      color: theme.success,
    },
    info: {
      color: theme.info,
    },
    warning: {
      color: theme.warning,
    },
    amount: {
      color: theme.success,
      fontWeight: '900',
      fontSize: 13,
    },
    amountNegative: {
      color: theme.warning,
    },
  });
}
