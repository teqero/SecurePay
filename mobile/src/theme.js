export const themes = {
  dark: {
    mode: 'dark',
    statusBar: 'light',
    background: '#050814',
    surface: 'rgba(13, 23, 48, 0.96)',
    surfaceAlt: '#101a33',
    card: '#0b142b',
    border: '#24365f',
    text: '#eef5ff',
    muted: '#9fb0d3',
    primary: '#38bdf8',
    primaryStrong: '#0ea5e9',
    secondary: '#8b5cf6',
    success: '#34d399',
    warning: '#fbbf24',
    danger: '#fb7185',
    info: '#60a5fa',
    overlay: 'rgba(5, 8, 20, 0.72)',
    input: '#0f1c38',
    shadow: '#000000',
  },
  light: {
    mode: 'light',
    statusBar: 'dark',
    background: '#f4f7ff',
    surface: '#ffffff',
    surfaceAlt: '#edf4ff',
    card: '#ffffff',
    border: '#d9e3f5',
    text: '#0b1c3d',
    muted: '#5d6d89',
    primary: '#0d4fdd',
    primaryStrong: '#073bb1',
    secondary: '#7c3aed',
    success: '#0f8f4f',
    warning: '#b7791f',
    danger: '#c73434',
    info: '#2563eb',
    overlay: 'rgba(11, 28, 61, 0.18)',
    input: '#fbfcff',
    shadow: '#9aa8c7',
  },
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

export const radius = {
  sm: 10,
  md: 14,
  lg: 18,
  xl: 24,
  pill: 999,
};

export const paymentRailPreview = [
  'Multicaixa Express',
  'Referencia Multicaixa',
  'Unitel Money',
  'Afrimoney',
  'Transferencia Bancaria',
];

export function formatKwanza(value) {
  return `AOA ${Number(value || 0).toLocaleString('pt-PT')}`;
}

export function getRoleLabel(role) {
  const labels = {
    admin: 'Administrador',
    seller: 'Vendedor',
    buyer: 'Comprador',
    delivery: 'Entregador',
    employee: 'Operações',
  };

  return labels[role] || 'Visitante';
}
