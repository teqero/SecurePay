import React, { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { formatKwanza, radius, spacing } from '../theme';

const events = [
  { id: 'a1', title: 'Pagamento confirmado', detail: 'Multicaixa Express · SP-1042', amount: 920000, tone: 'success' },
  { id: 'a2', title: 'Escrow em revisão', detail: 'Risk score moderado · aprovação manual', amount: 450000, tone: 'warning' },
  { id: 'a3', title: 'KYC aprovado', detail: 'Documento e selfie verificados', amount: null, tone: 'info' },
  { id: 'a4', title: 'Fundos libertados', detail: 'Entrega confirmada pelo comprador', amount: 125000, tone: 'success' },
];

const alerts = [
  'Confirme sempre o vendedor antes de pagar.',
  'Nunca liberte fundos fora da timeline SecurePay.',
  'Pagamentos de alto valor podem exigir revisão manual.',
];

export default function ActivityScreen({ theme }) {
  const styles = useMemo(() => createStyles(theme), [theme]);

  return (
    <ScrollView contentContainerStyle={styles.wrapper} showsVerticalScrollIndicator={false}>
      <View style={styles.summary}>
        <Text style={styles.kicker}>Atividade financeira</Text>
        <Text style={styles.title}>Histórico claro, recibos e alertas em tempo real.</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Timeline recente</Text>
        {events.map(event => (
          <View key={event.id} style={styles.eventRow}>
            <View style={[styles.marker, styles[event.tone]]} />
            <View style={styles.eventContent}>
              <Text style={styles.eventTitle}>{event.title}</Text>
              <Text style={styles.eventDetail}>{event.detail}</Text>
            </View>
            {event.amount ? <Text style={styles.eventAmount}>{formatKwanza(event.amount)}</Text> : null}
          </View>
        ))}
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Alertas inteligentes</Text>
        {alerts.map(alert => (
          <Text key={alert} style={styles.alertText}>{alert}</Text>
        ))}
      </View>
    </ScrollView>
  );
}

function createStyles(theme) {
  return StyleSheet.create({
    wrapper: {
      gap: spacing.lg,
      paddingBottom: spacing.xl,
    },
    summary: {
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
    eventRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      paddingVertical: spacing.md,
      borderTopWidth: 1,
      borderTopColor: theme.border,
    },
    marker: {
      width: 12,
      height: 12,
      borderRadius: 6,
    },
    success: {
      backgroundColor: theme.success,
    },
    warning: {
      backgroundColor: theme.warning,
    },
    info: {
      backgroundColor: theme.info,
    },
    eventContent: {
      flex: 1,
    },
    eventTitle: {
      color: theme.text,
      fontWeight: '900',
    },
    eventDetail: {
      color: theme.muted,
      fontSize: 12,
      marginTop: spacing.xs,
    },
    eventAmount: {
      color: theme.text,
      fontWeight: '900',
      fontSize: 12,
    },
    alertText: {
      color: theme.muted,
      lineHeight: 20,
      paddingVertical: spacing.sm,
      borderTopWidth: 1,
      borderTopColor: theme.border,
    },
  });
}
