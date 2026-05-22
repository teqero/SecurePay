import React, { useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { API_BASE_URL, securePayApi } from '../services/api';

export default function ApiScreen() {
  const [loading, setLoading] = useState(false);
  const [health, setHealth] = useState(null);
  const [apiTest, setApiTest] = useState(null);
  const [error, setError] = useState('');

  async function runChecks() {
    setLoading(true);
    setError('');
    setHealth(null);
    setApiTest(null);

    try {
      const [healthResponse, testResponse] = await Promise.all([
        securePayApi.getHealth(),
        securePayApi.getApiTest(),
      ]);

      setHealth(healthResponse);
      setApiTest(testResponse);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScrollView contentContainerStyle={styles.wrapper}>
      <View style={styles.card}>
        <Text style={styles.label}>Base URL atual</Text>
        <Text style={styles.value}>{API_BASE_URL}</Text>

        <TouchableOpacity onPress={runChecks} style={styles.button} disabled={loading}>
          {loading ? (
            <ActivityIndicator color="#ffffff" />
          ) : (
            <Text style={styles.buttonText}>Testar conectividade</Text>
          )}
        </TouchableOpacity>
      </View>

      {!!error && (
        <View style={styles.errorCard}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}

      {!!health && (
        <View style={styles.resultCard}>
          <Text style={styles.resultTitle}>Health</Text>
          <Text style={styles.resultText}>Status: {health.status}</Text>
          <Text style={styles.resultText}>Mensagem: {health.message}</Text>
        </View>
      )}

      {!!apiTest && (
        <View style={styles.resultCard}>
          <Text style={styles.resultTitle}>API Test</Text>
          <Text style={styles.resultText}>{apiTest.message}</Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: 12,
    paddingBottom: 20,
  },
  card: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e0e7f5',
    borderRadius: 12,
    padding: 14,
    gap: 10,
  },
  label: {
    color: '#4c5970',
    fontSize: 12,
  },
  value: {
    color: '#0b1c3d',
    fontWeight: '700',
  },
  button: {
    marginTop: 4,
    borderRadius: 10,
    backgroundColor: '#0d4fdd',
    paddingVertical: 12,
    alignItems: 'center',
  },
  buttonText: {
    color: '#ffffff',
    fontWeight: '700',
  },
  resultCard: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#dbe5ff',
    borderRadius: 12,
    padding: 14,
    gap: 6,
  },
  resultTitle: {
    color: '#0b1c3d',
    fontWeight: '800',
  },
  resultText: {
    color: '#24324d',
  },
  errorCard: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#f4cccc',
    backgroundColor: '#fff4f4',
    padding: 12,
  },
  errorText: {
    color: '#c73434',
    fontWeight: '700',
  },
});
