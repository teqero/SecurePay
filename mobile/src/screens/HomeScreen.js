import React, { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { securePayApi } from '../services/api';
import { formatKwanza, getRoleLabel, paymentRailPreview } from '../theme';

export default function HomeScreen({ theme, session, onNavigate }) {
  const styles = useMemo(() => createStyles(theme), [theme]);
  const userName = session?.user?.firstName || 'Visitante';
  const role = getRoleLabel(session?.user?.role);
  const [paymentMethods, setPaymentMethods] = useState(paymentRailPreview);

  useEffect(() => {
    let mounted = true;

    async function loadPaymentMethods() {
      try {
        const response = await securePayApi.getPaymentMethods();
        if (mounted && Array.isArray(response.methods)) {
          setPaymentMethods(response.methods.slice(0, 5).map(method => method.name));
        }
      } catch (error) {
        setPaymentMethods(paymentRailPreview);
      }
    }

    loadPaymentMethods();

    return () => {
      mounted = false;
    };
  }, []);

  return (
    <ScrollView contentContainerStyle={styles.wrapper} showsVerticalScrollIndicator={false}>
      <View style={styles.cardHero}>
        <Text style={styles.heroKicker}>Compra segura, entrega verificada</Text>
        <Text style={styles.heroTitle}>Escrow moderno para Angola</Text>
        <Text style={styles.heroText}>
          O comprador paga, a SecurePay guarda o valor e o vendedor recebe apenas depois da entrega confirmada.
        </Text>
        <View style={styles.heroMetrics}>
          <Metric label="Comissão" value="10%" styles={styles} />
          <Metric label="Moeda" value="AOA" styles={styles} />
          <Metric label="Proteção" value="Escrow" styles={styles} />
        </View>
      </View>

      <View style={styles.balancePanel}>
        <View>
          <Text style={styles.infoLabel}>Saldo protegido</Text>
          <Text style={styles.balanceValue}>{formatKwanza(session ? 450000 : 0)}</Text>
        </View>
        <View style={styles.securityBadge}>
          <Text style={styles.securityBadgeText}>{session ? 'KYC OK' : 'Entrar'}</Text>
        </View>
      </View>

      <View style={styles.row}>
        <InfoCard label="Utilizador" value={userName} styles={styles} />
        <InfoCard label="Perfil" value={role} styles={styles} />
      </View>

      <View style={styles.cardActions}>
        <Text style={styles.sectionTitle}>Pagamentos Angola</Text>
        <Text style={styles.sectionText}>Métodos preparados para checkout local e reconciliação escrow.</Text>
        <View style={styles.methodGrid}>
          {paymentMethods.map(method => (
            <View key={method} style={styles.methodPill}>
              <Text style={styles.methodText}>{method}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.cardActions}>
        <Text style={styles.sectionTitle}>Ações rápidas</Text>
        <View style={styles.quickGrid}>
          <QuickAction label="Carteira" onPress={() => onNavigate('wallet')} styles={styles} />
          <QuickAction label="Criar escrow" onPress={() => onNavigate('escrow')} styles={styles} />
          <QuickAction label={session ? 'Perfil' : 'Entrar'} onPress={() => onNavigate('profile')} styles={styles} />
        </View>
      </View>
    </ScrollView>
  );
}

function QuickAction({ label, onPress, styles }) {
  return (
    <TouchableOpacity style={styles.quickAction} onPress={onPress}>
      <Text style={styles.quickActionText}>{label}</Text>
    </TouchableOpacity>
  );
}

function Metric({ label, value, styles }) {
  return (
    <View style={styles.metric}>
      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.metricLabel}>{label}</Text>
    </View>
  );
}

function InfoCard({ label, value, styles }) {
  return (
    <View style={styles.infoCard}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

function createStyles(theme) {
  return StyleSheet.create({
    wrapper: {
      gap: 14,
      paddingBottom: 24,
    },
    cardHero: {
      backgroundColor: theme.mode === 'dark' ? '#071026' : '#0b1c3d',
      borderRadius: 24,
      padding: 20,
      borderWidth: 1,
      borderColor: theme.mode === 'dark' ? '#23477a' : '#17356d',
      shadowColor: theme.shadow,
      shadowOpacity: 0.22,
      shadowRadius: 18,
      shadowOffset: { width: 0, height: 12 },
    },
    heroKicker: {
      color: theme.primary,
      fontSize: 12,
      fontWeight: '900',
      letterSpacing: 1.1,
      marginBottom: 8,
      textTransform: 'uppercase',
    },
    heroTitle: {
      color: '#ffffff',
      fontSize: 24,
      fontWeight: '900',
    },
    heroText: {
      color: '#d7e5ff',
      marginTop: 8,
      lineHeight: 21,
    },
    heroMetrics: {
      flexDirection: 'row',
      gap: 8,
      marginTop: 18,
    },
    metric: {
      flex: 1,
      borderRadius: 16,
      padding: 10,
      backgroundColor: 'rgba(255, 255, 255, 0.10)',
      borderWidth: 1,
      borderColor: 'rgba(255, 255, 255, 0.15)',
    },
    metricValue: {
      color: '#ffffff',
      fontSize: 15,
      fontWeight: '900',
    },
    metricLabel: {
      color: '#bcd1f5',
      fontSize: 11,
      marginTop: 2,
    },
    row: {
      flexDirection: 'row',
      gap: 10,
    },
    balancePanel: {
      borderRadius: 18,
      backgroundColor: theme.card,
      padding: 16,
      borderWidth: 1,
      borderColor: theme.border,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 10,
    },
    balanceValue: {
      color: theme.text,
      fontSize: 24,
      fontWeight: '900',
      marginTop: 4,
    },
    securityBadge: {
      borderRadius: 999,
      paddingHorizontal: 12,
      paddingVertical: 8,
      backgroundColor: theme.surfaceAlt,
      borderWidth: 1,
      borderColor: theme.border,
    },
    securityBadgeText: {
      color: theme.success,
      fontSize: 12,
      fontWeight: '900',
    },
    infoCard: {
      flex: 1,
      borderRadius: 18,
      backgroundColor: theme.card,
      padding: 14,
      borderWidth: 1,
      borderColor: theme.border,
    },
    infoLabel: {
      color: theme.muted,
      fontSize: 12,
    },
    infoValue: {
      marginTop: 6,
      color: theme.text,
      fontSize: 15,
      fontWeight: '700',
      textTransform: 'capitalize',
    },
    cardActions: {
      borderRadius: 18,
      backgroundColor: theme.card,
      padding: 16,
      borderWidth: 1,
      borderColor: theme.border,
      gap: 10,
    },
    sectionTitle: {
      fontSize: 15,
      fontWeight: '800',
      color: theme.text,
    },
    sectionText: {
      color: theme.muted,
      lineHeight: 19,
    },
    methodGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
    methodPill: {
      borderRadius: 999,
      borderWidth: 1,
      borderColor: theme.border,
      backgroundColor: theme.surfaceAlt,
      paddingHorizontal: 12,
      paddingVertical: 8,
    },
    methodText: {
      color: theme.text,
      fontSize: 12,
      fontWeight: '700',
    },
    primaryButton: {
      backgroundColor: theme.primary,
      borderRadius: 14,
      paddingVertical: 12,
      alignItems: 'center',
    },
    primaryButtonText: {
      color: '#ffffff',
      fontWeight: '700',
    },
    quickGrid: {
      flexDirection: 'row',
      gap: 8,
    },
    quickAction: {
      flex: 1,
      borderRadius: 14,
      backgroundColor: theme.primary,
      paddingVertical: 12,
      alignItems: 'center',
    },
    quickActionText: {
      color: '#ffffff',
      fontSize: 12,
      fontWeight: '900',
    },
    secondaryButton: {
      borderColor: theme.primary,
      borderWidth: 1,
      borderRadius: 14,
      paddingVertical: 12,
      alignItems: 'center',
    },
    secondaryButtonText: {
      color: theme.primary,
      fontWeight: '700',
    },
  });
}
