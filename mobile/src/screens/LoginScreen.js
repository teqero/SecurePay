import React, { useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { securePayApi } from '../services/api';

export default function LoginScreen({ onLoggedIn }) {
  const [email, setEmail] = useState('admin@securepay.ao');
  const [password, setPassword] = useState('admin123');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function handleLogin() {
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const response = await securePayApi.login(email.trim(), password);
      setSuccess(response.message || 'Login realizado com sucesso.');
      onLoggedIn(response);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Entrar na conta</Text>
      <Text style={styles.caption}>Use os utilizadores de teste do SecurePay.</Text>

      <TextInput
        style={styles.input}
        value={email}
        onChangeText={setEmail}
        placeholder="Email"
        autoCapitalize="none"
        keyboardType="email-address"
      />
      <TextInput
        style={styles.input}
        value={password}
        onChangeText={setPassword}
        placeholder="Senha"
        secureTextEntry
      />

      <TouchableOpacity
        onPress={handleLogin}
        style={[styles.button, loading && styles.buttonDisabled]}
        disabled={loading}
      >
        {loading ? <ActivityIndicator color="#ffffff" /> : <Text style={styles.buttonText}>Fazer login</Text>}
      </TouchableOpacity>

      {!!success && <Text style={styles.success}>{success}</Text>}
      {!!error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e0e7f5',
    borderRadius: 12,
    padding: 14,
    gap: 10,
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    color: '#0b1c3d',
  },
  caption: {
    color: '#4c5970',
    fontSize: 13,
  },
  input: {
    borderWidth: 1,
    borderColor: '#d6ddeb',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#fbfcff',
  },
  button: {
    backgroundColor: '#0d4fdd',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  buttonDisabled: {
    opacity: 0.75,
  },
  buttonText: {
    color: '#ffffff',
    fontWeight: '700',
  },
  success: {
    color: '#0f8f4f',
    fontSize: 13,
  },
  error: {
    color: '#c73434',
    fontSize: 13,
  },
});
