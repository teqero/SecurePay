import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function HomeScreen({ session, onGoToLogin, onLogout }) {
  const userName = session?.user?.firstName || 'Visitante';
  const role = session?.user?.role || 'sem sessao';

  return (
    <View style={styles.wrapper}>
      <View style={styles.cardHero}>
        <Text style={styles.heroTitle}>Componente Mobile SecurePay</Text>
        <Text style={styles.heroText}>
          Aplicacao base pronta para Android e iOS, integrada aos endpoints principais do backend.
        </Text>
      </View>

      <View style={styles.row}>
        <InfoCard label="Utilizador" value={userName} />
        <InfoCard label="Perfil" value={role} />
      </View>

      <View style={styles.cardActions}>
        <Text style={styles.sectionTitle}>Acoes Rapidas</Text>

        {!session ? (
          <TouchableOpacity style={styles.primaryButton} onPress={onGoToLogin}>
            <Text style={styles.primaryButtonText}>Entrar na Conta</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.secondaryButton} onPress={onLogout}>
            <Text style={styles.secondaryButtonText}>Terminar Sessao</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

function InfoCard({ label, value }) {
  return (
    <View style={styles.infoCard}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: 14,
  },
  cardHero: {
    backgroundColor: '#0b1c3d',
    borderRadius: 14,
    padding: 16,
  },
  heroTitle: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '800',
  },
  heroText: {
    color: '#d3defa',
    marginTop: 8,
    lineHeight: 20,
  },
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  infoCard: {
    flex: 1,
    borderRadius: 12,
    backgroundColor: '#ffffff',
    padding: 14,
    borderWidth: 1,
    borderColor: '#e0e7f5',
  },
  infoLabel: {
    color: '#4c5970',
    fontSize: 12,
  },
  infoValue: {
    marginTop: 6,
    color: '#0b1c3d',
    fontSize: 15,
    fontWeight: '700',
    textTransform: 'capitalize',
  },
  cardActions: {
    borderRadius: 12,
    backgroundColor: '#ffffff',
    padding: 14,
    borderWidth: 1,
    borderColor: '#e0e7f5',
    gap: 10,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0b1c3d',
  },
  primaryButton: {
    backgroundColor: '#0d4fdd',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: '#ffffff',
    fontWeight: '700',
  },
  secondaryButton: {
    borderColor: '#0d4fdd',
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: '#0d4fdd',
    fontWeight: '700',
  },
});
