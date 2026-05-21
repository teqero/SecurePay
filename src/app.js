const express = require('express');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, '..', 'public')));

// Rotas principais
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
});

app.get('/admin', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'public', 'admin.html'));
});

app.get('/login', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'public', 'login.html'));
});

app.get('/register', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'public', 'register.html'));
});

app.get('/dashboard', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'public', 'dashboard.html'));
});

app.get('/seller-dashboard', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/seller-dashboard.html'));
});

app.get('/delivery-dashboard', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/delivery-dashboard.html'));
});

app.get('/delivery-tracking', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/delivery-tracking.html'));
});

app.get('/users', (req, res) => {
    res.sendFile(path.join(__dirname, '../public/users.html'));
});

// Import routes
const authRoutes = require('./routes/auth');
const adminRoutes = require('./routes/admin');
const multicaixaRoutes = require('./routes/multicaixa');
const emisRoutes = require('./routes/emis');
const trackingRoutes = require('./routes/tracking');

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/multicaixa', multicaixaRoutes);
app.use('/api/emis', emisRoutes);
app.use('/api/tracking', trackingRoutes);

// Rota de saúde
app.get('/health', (req, res) => {
    res.json({
        status: 'OK',
        message: 'SecurePay - Sistema de Intermediação Segura está funcionando!',
        timestamp: new Date().toISOString(),
        version: '3.0.0',
        features: [
            'Sistema de Intermediação Segura Completo',
            'Gestão de Usuários (Admin, Vendedor, Comprador, Entregador, Funcionário)',
            'Integração Multicaixa',
            'Integração EMIS',
            'Pagamento por Referência',
            'Gestão de Pedidos e Entregas'
        ]
    });
});

// Rota de teste da API
app.get('/api/test', (req, res) => {
    res.json({
        message: 'API SecurePay - Sistema de Intermediação Segura funcionando!',
        features: [
            'Sistema de Intermediação Segura para Compra/Venda Online',
            'Múltiplos Tipos de Usuário',
            'Integração Multicaixa e EMIS',
            'Pagamento por Referência',
            'Gestão Administrativa Completa',
            'Taxa de 10% de Comissão'
        ],
        timestamp: new Date().toISOString()
    });
});

// Rota para capturar todas as outras requisições
app.use('*', (req, res) => {
    res.status(404).json({
        error: 'Rota não encontrada',
        message: 'A rota solicitada não existe na aplicação SecurePay',
        availableRoutes: ['/', '/admin', '/login', '/register', '/dashboard', '/health', '/api/test']
    });
});

// Inicialização do servidor
app.listen(PORT, () => {
    console.log('�� Servidor SecurePay - Sistema de Intermediação Segura rodando na porta', PORT);
    console.log('📊 Ambiente:', process.env.NODE_ENV || 'development');
    console.log('🔗 URL: http://localhost:' + PORT);
    console.log('📱 Dashboard: http://localhost:' + PORT + '/dashboard');
    console.log('🔧 Admin: http://localhost:' + PORT + '/admin');
    console.log('🔧 API Test: http://localhost:' + PORT + '/api/test');
});

module.exports = app; 