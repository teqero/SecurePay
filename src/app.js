const express = require('express');
const path = require('path');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');

const app = express();
const PORT = process.env.PORT || 3001;

const isProduction = process.env.NODE_ENV === 'production';
const defaultDevOrigins = [
    'http://localhost:3001',
    'http://127.0.0.1:3001',
    'http://localhost:8081',
    'http://127.0.0.1:8081',
    'http://localhost:8082',
    'http://127.0.0.1:8082',
    'http://localhost:19006',
    'http://127.0.0.1:19006'
].join(',');

const allowedOrigins = (process.env.CORS_ORIGIN || defaultDevOrigins)
    .split(',')
    .map(origin => origin.trim())
    .filter(Boolean);

if (isProduction) {
    const missingProductionEnv = ['JWT_SECRET', 'CORS_ORIGIN']
        .filter(key => !process.env[key]);

    if (missingProductionEnv.length > 0) {
        throw new Error(`Configuração de produção incompleta: ${missingProductionEnv.join(', ')}`);
    }
}

app.disable('x-powered-by');
app.set('trust proxy', 1);

app.use(helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            scriptSrc: ["'self'", "'unsafe-inline'", "https://cdn.tailwindcss.com"],
            scriptSrcAttr: ["'unsafe-inline'", "'unsafe-hashes'"],
            styleSrc: ["'self'", "'unsafe-inline'", "https:"],
            imgSrc: ["'self'", "data:", "https:"],
            fontSrc: ["'self'", "data:", "https:"],
            connectSrc: ["'self'", "https:"],
            objectSrc: ["'none'"],
            baseUri: ["'self'"],
            formAction: ["'self'"]
        }
    }
}));

app.use(cors({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
            return callback(null, true);
        }
        return callback(new Error('Origem não permitida pelo CORS'));
    },
    credentials: true
}));

const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: isProduction ? 200 : 1000,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        error: 'Muitas requisições. Tente novamente em alguns minutos.'
    }
});

app.use('/api', apiLimiter);
app.use(morgan(isProduction ? 'combined' : 'dev'));

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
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
const paymentRoutes = require('./routes/payments');
const productRoutes = require('./routes/products');
const orderRoutes = require('./routes/orders');
const shipmentRoutes = require('./routes/shipments');
const userRoutes = require('./routes/users');
const multicaixaRoutes = require('./routes/multicaixa');
const emisRoutes = require('./routes/emis');
const trackingRoutes = require('./routes/tracking');

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/shipments', shipmentRoutes);
app.use('/api/users', userRoutes);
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
            'Catálogo de pagamentos Angola',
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
            'Integração Multicaixa, EMIS, mobile money e transferências',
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
        availableRoutes: [
            '/',
            '/admin',
            '/login',
            '/register',
            '/dashboard',
            '/health',
            '/api/test',
            '/api/payments',
            '/api/payments/methods',
            '/api/orders',
            '/api/products',
            '/api/shipments'
        ]
    });
});

// Handler de erro global
app.use((err, req, res, next) => {
    if (err && err.message && err.message.includes('CORS')) {
        return res.status(403).json({
            success: false,
            error: 'Acesso bloqueado por política de CORS'
        });
    }

    console.error('Erro não tratado:', err);
    return res.status(500).json({
        success: false,
        error: 'Erro interno do servidor'
    });
});

// Inicialização do servidor
app.listen(PORT, () => {
    console.log('Servidor SecurePay - Sistema de Intermediação Segura rodando na porta', PORT);
    console.log('Ambiente:', process.env.NODE_ENV || 'development');
    console.log('URL: http://localhost:' + PORT);
    console.log('Dashboard: http://localhost:' + PORT + '/dashboard');
    console.log('Admin: http://localhost:' + PORT + '/admin');
    console.log('API Test: http://localhost:' + PORT + '/api/test');
});

module.exports = app; 