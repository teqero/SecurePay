import React, { useMemo, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { securePayApi } from '../services/api';

export default function LoginScreen({ theme, onLoggedIn }) {
  const styles = useMemo(() => createStyles(theme), [theme]);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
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
      <Text style={styles.caption}>Acesso seguro para compradores, vendedores, entregadores e equipa operacional.</Text>

      <TextInput
        style={styles.input}
        value={email}
        onChangeText={setEmail}
        placeholder="Email"
        placeholderTextColor={theme.muted}
        autoCapitalize="none"
        keyboardType="email-address"
      />
      <TextInput
        style={styles.input}
        value={password}
        onChangeText={setPassword}
        placeholder="Senha"
        placeholderTextColor={theme.muted}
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

function createStyles(theme) {
  return StyleSheet.create({
  card: {
    backgroundColor: theme.card,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 20,
    padding: 18,
    gap: 12,
  },
  title: {
    fontSize: 22,
    fontWeight: '900',
    color: theme.text,
  },
  caption: {
    color: theme.muted,
    fontSize: 13,
    lineHeight: 19,
  },
  input: {
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 12,
    backgroundColor: theme.input,
    color: theme.text,
  },
  button: {
    backgroundColor: theme.primary,
    borderRadius: 14,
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
    color: theme.success,
    fontSize: 13,
  },
  error: {
    color: theme.danger,
    fontSize: 13,
  },
});
}
