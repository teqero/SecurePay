import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { formatKwanza, radius, spacing } from '../theme';

const escrows = [
  {
    id: 'SP-1042',
    title: 'iPhone 15 Pro',
    amount: 920000,
    buyer: 'Pedro Costa',
    seller: 'TechStore Angola',
    status: 'Fundos protegidos',
    step: 2,
  },
  {
    id: 'SP-1038',
    title: 'Laptop Dell Inspiron',
    amount: 450000,
    buyer: 'João Silva',
    seller: 'Maria Santos',
    status: 'Aguardando entrega',
    step: 3,
  },
];

const flowSteps = ['Criar', 'Pagar', 'Proteger', 'Entregar', 'Libertar'];

export default function EscrowScreen({ theme, session, onRequireLogin }) {
  const styles = useMemo(() => createStyles(theme), [theme]);
  const isAuthenticated = Boolean(session);

  return (
    <ScrollView contentContainerStyle={styles.wrapper} showsVerticalScrollIndicator={false}>
      <View style={styles.hero}>
        <Text style={styles.kicker}>Escrow protegido</Text>
        <Text style={styles.title}>Crie pagamentos seguros com condições claras.</Text>
        <Text style={styles.subtitle}>
          O dinheiro fica retido até a entrega ser confirmada ou uma disputa ser resolvida pela equipa SecurePay.
        </Text>
        <TouchableOpacity style={styles.primaryButton} onPress={isAuthenticated ? undefined : onRequireLogin}>
          <Text style={styles.primaryButtonText}>{isAuthenticated ? 'Criar novo escrow' : 'Entrar para criar escrow'}</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Fluxo de proteção</Text>
        <View style={styles.timeline}>
          {flowSteps.map((step, index) => (
            <View key={step} style={styles.timelineStep}>
              <View style={[styles.dot, index <= 2 && styles.dotActive]} />
              <Text style={[styles.timelineText, index <= 2 && styles.timelineTextActive]}>{step}</Text>
            </View>
          ))}
        </View>
      </View>

      {escrows.map(escrow => (
        <View key={escrow.id} style={styles.escrowCard}>
          <View style={styles.cardHeader}>
            <View>
              <Text style={styles.escrowId}>{escrow.id}</Text>
              <Text style={styles.escrowTitle}>{escrow.title}</Text>
            </View>
            <Text style={styles.amount}>{formatKwanza(escrow.amount)}</Text>
          </View>

          <View style={styles.parties}>
            <Party label="Comprador" value={escrow.buyer} styles={styles} />
            <Party label="Vendedor" value={escrow.seller} styles={styles} />
          </View>

          <View style={styles.statusRow}>
            <Text style={styles.status}>{escrow.status}</Text>
            <Text style={styles.progress}>{escrow.step}/5</Text>
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

function Party({ label, value, styles }) {
  return (
    <View style={styles.party}>
      <Text style={styles.partyLabel}>{label}</Text>
      <Text style={styles.partyValue}>{value}</Text>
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
      fontSize: 24,
      fontWeight: '900',
      lineHeight: 30,
    },
    subtitle: {
      color: theme.muted,
      lineHeight: 20,
    },
    primaryButton: {
      marginTop: spacing.md,
      borderRadius: radius.md,
      backgroundColor: theme.primary,
      paddingVertical: spacing.md,
      alignItems: 'center',
    },
    primaryButtonText: {
      color: '#ffffff',
      fontWeight: '900',
    },
    card: {
      borderRadius: radius.lg,
      padding: spacing.lg,
      backgroundColor: theme.card,
      borderWidth: 1,
      borderColor: theme.border,
      gap: spacing.md,
    },
    sectionTitle: {
      color: theme.text,
      fontSize: 16,
      fontWeight: '900',
    },
    timeline: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      gap: spacing.xs,
    },
    timelineStep: {
      alignItems: 'center',
      flex: 1,
      gap: spacing.xs,
    },
    dot: {
      width: 12,
      height: 12,
      borderRadius: 6,
      backgroundColor: theme.surfaceAlt,
      borderWidth: 1,
      borderColor: theme.border,
    },
    dotActive: {
      backgroundColor: theme.success,
      borderColor: theme.success,
    },
    timelineText: {
      color: theme.muted,
      fontSize: 10,
      fontWeight: '700',
    },
    timelineTextActive: {
      color: theme.text,
    },
    escrowCard: {
      borderRadius: radius.lg,
      backgroundColor: theme.card,
      borderWidth: 1,
      borderColor: theme.border,
      padding: spacing.lg,
      gap: spacing.md,
    },
    cardHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      gap: spacing.md,
    },
    escrowId: {
      color: theme.primary,
      fontWeight: '900',
      fontSize: 12,
    },
    escrowTitle: {
      color: theme.text,
      fontSize: 18,
      fontWeight: '900',
      marginTop: spacing.xs,
    },
    amount: {
      color: theme.text,
      fontWeight: '900',
      fontSize: 14,
    },
    parties: {
      flexDirection: 'row',
      gap: spacing.sm,
    },
    party: {
      flex: 1,
      borderRadius: radius.md,
      padding: spacing.md,
      backgroundColor: theme.surfaceAlt,
      borderWidth: 1,
      borderColor: theme.border,
    },
    partyLabel: {
      color: theme.muted,
      fontSize: 11,
    },
    partyValue: {
      color: theme.text,
      fontWeight: '800',
      marginTop: spacing.xs,
    },
    statusRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      borderTopWidth: 1,
      borderTopColor: theme.border,
      paddingTop: spacing.md,
    },
    status: {
      color: theme.success,
      fontWeight: '900',
    },
    progress: {
      color: theme.muted,
      fontWeight: '800',
    },
  });
}
