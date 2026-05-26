import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import { API_BASE_URL, securePayApi } from '../services/api';

export default function ApiScreen({ theme }) {
  const { width } = useWindowDimensions();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const [loading, setLoading] = useState(false);
  const [health, setHealth] = useState(null);
  const [apiTest, setApiTest] = useState(null);
  const [paymentMethods, setPaymentMethods] = useState(null);
  const [error, setError] = useState('');

  const ui = useMemo(() => {
    if (width >= 900) {
      return {
        containerMaxWidth: 860,
        horizontalPadding: 28,
        cardPadding: 20,
        titleSize: 14,
        bodySize: 16,
        buttonHeight: 52,
      };
    }

    if (width >= 600) {
      return {
        containerMaxWidth: 620,
        horizontalPadding: 22,
        cardPadding: 18,
        titleSize: 13,
        bodySize: 15,
        buttonHeight: 50,
      };
    }

    return {
      containerMaxWidth: 520,
      horizontalPadding: 14,
      cardPadding: 14,
      titleSize: 12,
      bodySize: 14,
      buttonHeight: 48,
    };
  }, [width]);

  async function runChecks() {
    setLoading(true);
    setError('');
    setHealth(null);
    setApiTest(null);
    setPaymentMethods(null);

    try {
      const [healthResponse, testResponse, methodsResponse] = await Promise.all([
        securePayApi.getHealth(),
        securePayApi.getApiTest(),
        securePayApi.getPaymentMethods(),
      ]);

      setHealth(healthResponse);
      setApiTest(testResponse);
      setPaymentMethods(methodsResponse);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[
            styles.wrapper,
            { paddingHorizontal: ui.horizontalPadding, paddingBottom: 24 },
          ]}
        >
          <View style={[styles.innerContainer, { maxWidth: ui.containerMaxWidth }]}>
            <View style={[styles.card, { padding: ui.cardPadding }]}>
              <Text style={[styles.label, { fontSize: ui.titleSize }]}>Base URL atual</Text>
              <Text style={[styles.value, { fontSize: ui.bodySize }]} numberOfLines={2}>
                {API_BASE_URL}
              </Text>

              <TouchableOpacity
                onPress={runChecks}
                style={[styles.button, { minHeight: ui.buttonHeight }]}
                disabled={loading}
                activeOpacity={0.85}
                hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
              >
                {loading ? (
                  <ActivityIndicator color="#ffffff" />
                ) : (
                  <Text style={[styles.buttonText, { fontSize: ui.bodySize }]}>
                    Testar conectividade
                  </Text>
                )}
              </TouchableOpacity>
            </View>

            {!!error && (
              <View style={[styles.errorCard, { padding: ui.cardPadding }]}>
                <Text style={[styles.errorText, { fontSize: ui.bodySize }]}>{error}</Text>
              </View>
            )}

            {!!health && (
              <View style={[styles.resultCard, { padding: ui.cardPadding }]}>
                <Text style={[styles.resultTitle, { fontSize: ui.bodySize }]}>Health</Text>
                <Text style={[styles.resultText, { fontSize: ui.bodySize - 1 }]}>
                  Status: {health.status}
                </Text>
                <Text style={[styles.resultText, { fontSize: ui.bodySize - 1 }]}>
                  Mensagem: {health.message}
                </Text>
              </View>
            )}

            {!!apiTest && (
              <View style={[styles.resultCard, { padding: ui.cardPadding }]}>
                <Text style={[styles.resultTitle, { fontSize: ui.bodySize }]}>API Test</Text>
                <Text style={[styles.resultText, { fontSize: ui.bodySize - 1 }]}>
                  {apiTest.message}
                </Text>
              </View>
            )}

            {!!paymentMethods && (
              <View style={[styles.resultCard, { padding: ui.cardPadding }]}>
                <Text style={[styles.resultTitle, { fontSize: ui.bodySize }]}>Pagamentos Angola</Text>
                <Text style={[styles.resultText, { fontSize: ui.bodySize - 1 }]}>
                  {paymentMethods.total} métodos ativos no catálogo ({paymentMethods.currency})
                </Text>
              </View>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function createStyles(theme) {
  return StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.background,
  },
  flex: {
    flex: 1,
  },
  wrapper: {
    width: '100%',
  },
  innerContainer: {
    width: '100%',
    alignSelf: 'center',
    gap: 12,
  },
  card: {
    backgroundColor: theme.card,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 18,
    gap: 10,
  },
  label: {
    color: theme.muted,
    fontWeight: '600',
  },
  value: {
    color: theme.text,
    fontWeight: '700',
  },
  button: {
    marginTop: 4,
    borderRadius: 14,
    backgroundColor: theme.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  buttonText: {
    color: '#ffffff',
    fontWeight: '700',
  },
  resultCard: {
    backgroundColor: theme.card,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: 18,
    gap: 6,
  },
  resultTitle: {
    color: theme.text,
    fontWeight: '800',
  },
  resultText: {
    color: theme.muted,
  },
  errorCard: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: theme.danger,
    backgroundColor: theme.mode === 'dark' ? '#2a1018' : '#fff4f4',
  },
  errorText: {
    color: theme.danger,
    fontWeight: '700',
  },
});
}
