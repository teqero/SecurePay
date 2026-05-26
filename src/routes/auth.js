const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const Joi = require('joi');

const router = express.Router();

const JWT_SECRET = process.env.JWT_SECRET || 'securepay_dev_secret_change_me';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '8h';
const BCRYPT_ROUNDS = Number(process.env.BCRYPT_ROUNDS || 10);

const emailSchema = Joi.string().email({ tlds: { allow: false } }).required();
const strongPasswordSchema = Joi.string()
    .min(8)
    .max(128)
    .pattern(new RegExp('^(?=.*[A-Za-z])(?=.*\\d).+$'))
    .required();

const loginSchema = Joi.object({
    email: emailSchema,
    password: Joi.string().required(),
    remember: Joi.boolean().optional()
});

const registerSchema = Joi.object({
    firstName: Joi.string().trim().min(2).max(50).required(),
    lastName: Joi.string().trim().min(2).max(50).required(),
    email: emailSchema,
    phone: Joi.string().trim().min(6).max(20).required(),
    accountType: Joi.string().valid('admin', 'seller', 'delivery', 'buyer', 'employee').required(),
    password: strongPasswordSchema,
    confirmPassword: Joi.valid(Joi.ref('password')).required(),
    zone: Joi.string().allow('', null),
    deliveryFee: Joi.number().min(2000).max(15000).allow(null),
    storeName: Joi.string().allow('', null),
    storeDescription: Joi.string().allow('', null),
    category: Joi.string().allow('', null),
    address: Joi.string().allow('', null)
});

const changePasswordSchema = Joi.object({
    currentPassword: Joi.string().required(),
    newPassword: strongPasswordSchema,
    confirmPassword: Joi.valid(Joi.ref('newPassword')).required()
});

const forgotPasswordSchema = Joi.object({
    email: emailSchema
});

const resetPasswordSchema = Joi.object({
    token: Joi.string().required(),
    newPassword: strongPasswordSchema,
    confirmPassword: Joi.valid(Joi.ref('newPassword')).required()
});

function normalizeEmail(email) {
    return String(email || '').trim().toLowerCase();
}

function sanitizeUser(user) {
    return {
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone,
        role: user.role,
        status: user.status,
        zone: user.zone,
        storeName: user.storeName,
        storeDescription: user.storeDescription,
        category: user.category,
        deliveryFee: user.deliveryFee,
        rating: user.rating,
        totalDeliveries: user.totalDeliveries,
        address: user.address,
        createdAt: user.createdAt,
        lastLogin: user.lastLogin
    };
}

function generateToken(user) {
    return jwt.sign(
        {
            sub: user.id,
            role: user.role,
            email: user.email
        },
        JWT_SECRET,
        { expiresIn: JWT_EXPIRES_IN }
    );
}

function getUserFromToken(req) {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

    if (!token) {
        return { error: 'Token não fornecido', status: 401 };
    }

    try {
        const payload = jwt.verify(token, JWT_SECRET);
        const userId = Number(payload.sub);

        if (!Number.isInteger(userId)) {
            return { error: 'Token inválido', status: 401 };
        }

        const user = users.find(u => u.id === userId);

        if (!user) {
            return { error: 'Usuário não encontrado', status: 401 };
        }

        if (user.status !== 'active') {
            return { error: 'Conta desativada', status: 403 };
        }

        return { user };
    } catch (error) {
        return { error: 'Token inválido ou expirado', status: 401 };
    }
}

// Simulação de banco de dados de usuários (com hash de senha)
let users = [
    {
        id: 1,
        firstName: 'João',
        lastName: 'Silva',
        email: 'admin@securepay.ao',
        passwordHash: bcrypt.hashSync('admin123', BCRYPT_ROUNDS),
        phone: '923000000',
        role: 'admin',
        status: 'active',
        createdAt: '2024-01-01T00:00:00Z',
        lastLogin: '2024-12-15T10:00:00Z'
    },
    {
        id: 2,
        firstName: 'Maria',
        lastName: 'Santos',
        email: 'maria@securepay.ao',
        passwordHash: bcrypt.hashSync('vendedor123', BCRYPT_ROUNDS),
        phone: '923000001',
        role: 'seller',
        status: 'active',
        zone: 'Luanda Centro',
        storeName: 'TechStore Angola',
        storeDescription: 'Loja especializada em produtos tecnológicos',
        category: 'Tecnologia',
        createdAt: '2024-01-02T00:00:00Z',
        lastLogin: '2024-12-15T09:30:00Z'
    },
    {
        id: 3,
        firstName: 'Carlos',
        lastName: 'Mendes',
        email: 'carlos@delivery.ao',
        passwordHash: bcrypt.hashSync('entregador123', BCRYPT_ROUNDS),
        phone: '923000002',
        role: 'delivery',
        status: 'active',
        zone: 'Luanda Centro',
        deliveryFee: 5000,
        rating: 4.8,
        totalDeliveries: 156,
        createdAt: '2024-01-03T00:00:00Z',
        lastLogin: '2024-12-15T08:45:00Z'
    },
    {
        id: 4,
        firstName: 'Pedro',
        lastName: 'Costa',
        email: 'pedro@email.com',
        passwordHash: bcrypt.hashSync('comprador123', BCRYPT_ROUNDS),
        phone: '923000003',
        role: 'buyer',
        status: 'active',
        address: 'Rua das Flores, 123 - Luanda',
        createdAt: '2024-01-04T00:00:00Z',
        lastLogin: '2024-12-15T07:15:00Z'
    }
];

// Login
router.post('/login', async (req, res) => {
    try {
        const { error, value } = loginSchema.validate(req.body, { abortEarly: false });
        if (error) {
            return res.status(400).json({
                success: false,
                error: 'Dados inválidos',
                details: error.details.map(d => d.message)
            });
        }

        const normalizedEmail = normalizeEmail(value.email);
        const user = users.find(u => u.email === normalizedEmail);

        if (!user) {
            return res.status(401).json({
                success: false,
                error: 'Credenciais inválidas'
            });
        }

        const passwordMatch = await bcrypt.compare(value.password, user.passwordHash);
        if (!passwordMatch) {
            return res.status(401).json({
                success: false,
                error: 'Credenciais inválidas'
            });
        }

        if (user.status !== 'active') {
            return res.status(403).json({
                success: false,
                error: 'Conta desativada. Entre em contato com o suporte.'
            });
        }

        user.lastLogin = new Date().toISOString();
        const token = generateToken(user);

        return res.json({
            success: true,
            message: 'Login realizado com sucesso',
            token,
            user: sanitizeUser(user)
        });
    } catch (error) {
        console.error('Erro no login:', error);
        return res.status(500).json({
            success: false,
            error: 'Erro interno do servidor'
        });
    }
});

// Registro
router.post('/register', async (req, res) => {
    try {
        const { error, value } = registerSchema.validate(req.body, { abortEarly: false });
        if (error) {
            return res.status(400).json({
                success: false,
                error: 'Dados inválidos',
                details: error.details.map(d => d.message)
            });
        }

        const normalizedEmail = normalizeEmail(value.email);
        const existingUser = users.find(u => u.email === normalizedEmail);

        if (existingUser) {
            return res.status(409).json({
                success: false,
                error: 'Email já está em uso'
            });
        }

        if (value.accountType === 'delivery') {
            if (!value.zone || !value.deliveryFee) {
                return res.status(400).json({
                    success: false,
                    error: 'Para entregadores, zona e taxa de entrega são obrigatórios'
                });
            }
        }

        if (value.accountType === 'seller') {
            if (!value.zone || !value.storeName) {
                return res.status(400).json({
                    success: false,
                    error: 'Para vendedores, zona e nome da loja são obrigatórios'
                });
            }
        }

        const passwordHash = await bcrypt.hash(value.password, BCRYPT_ROUNDS);

        const newUser = {
            id: users.length + 1,
            firstName: value.firstName,
            lastName: value.lastName,
            email: normalizedEmail,
            phone: value.phone,
            passwordHash,
            role: value.accountType,
            status: 'active',
            zone: value.zone || null,
            deliveryFee: value.accountType === 'delivery' ? value.deliveryFee : null,
            storeName: value.accountType === 'seller' ? value.storeName : null,
            storeDescription: value.accountType === 'seller' ? value.storeDescription : null,
            category: value.accountType === 'seller' ? value.category : null,
            address: value.accountType === 'buyer' ? value.address : null,
            rating: value.accountType === 'delivery' ? 0 : null,
            totalDeliveries: value.accountType === 'delivery' ? 0 : null,
            createdAt: new Date().toISOString(),
            lastLogin: new Date().toISOString()
        };

        users.push(newUser);
        const token = generateToken(newUser);

        return res.status(201).json({
            success: true,
            message: 'Conta criada com sucesso',
            token,
            user: sanitizeUser(newUser)
        });
    } catch (error) {
        console.error('Erro no registro:', error);
        return res.status(500).json({
            success: false,
            error: 'Erro interno do servidor'
        });
    }
});

// Logout
router.post('/logout', (req, res) => {
    try {
        return res.json({
            success: true,
            message: 'Logout realizado com sucesso'
        });
    } catch (error) {
        console.error('Erro no logout:', error);
        return res.status(500).json({
            success: false,
            error: 'Erro interno do servidor'
        });
    }
});

// Verificar token
router.get('/verify', (req, res) => {
    try {
        const authResult = getUserFromToken(req);
        if (authResult.error) {
            return res.status(authResult.status).json({
                success: false,
                error: authResult.error
            });
        }

        return res.json({
            success: true,
            user: sanitizeUser(authResult.user)
        });
    } catch (error) {
        console.error('Erro na verificação:', error);
        return res.status(500).json({
            success: false,
            error: 'Erro interno do servidor'
        });
    }
});

// Alterar senha
router.put('/change-password', async (req, res) => {
    try {
        const authResult = getUserFromToken(req);
        if (authResult.error) {
            return res.status(authResult.status).json({
                success: false,
                error: authResult.error
            });
        }

        const { error, value } = changePasswordSchema.validate(req.body, { abortEarly: false });
        if (error) {
            return res.status(400).json({
                success: false,
                error: 'Dados inválidos',
                details: error.details.map(d => d.message)
            });
        }

        const user = authResult.user;
        const currentPasswordMatch = await bcrypt.compare(value.currentPassword, user.passwordHash);

        if (!currentPasswordMatch) {
            return res.status(400).json({
                success: false,
                error: 'Senha atual incorreta'
            });
        }

        user.passwordHash = await bcrypt.hash(value.newPassword, BCRYPT_ROUNDS);

        return res.json({
            success: true,
            message: 'Senha alterada com sucesso'
        });
    } catch (error) {
        console.error('Erro ao alterar senha:', error);
        return res.status(500).json({
            success: false,
            error: 'Erro interno do servidor'
        });
    }
});

// Esqueci a senha
router.post('/forgot-password', (req, res) => {
    try {
        const { error, value } = forgotPasswordSchema.validate(req.body, { abortEarly: false });
        if (error) {
            return res.status(400).json({
                success: false,
                error: 'Dados inválidos',
                details: error.details.map(d => d.message)
            });
        }

        const normalizedEmail = normalizeEmail(value.email);
        const user = users.find(u => u.email === normalizedEmail);

        if (!user) {
            return res.json({
                success: true,
                message: 'Se o email existir, será enviado um link de recuperação'
            });
        }

        return res.json({
            success: true,
            message: 'Se o email existir, será enviado um link de recuperação'
        });
    } catch (error) {
        console.error('Erro ao solicitar reset de senha:', error);
        return res.status(500).json({
            success: false,
            error: 'Erro interno do servidor'
        });
    }
});

// Reset de senha
router.post('/reset-password', async (req, res) => {
    try {
        const { error, value } = resetPasswordSchema.validate(req.body, { abortEarly: false });
        if (error) {
            return res.status(400).json({
                success: false,
                error: 'Dados inválidos',
                details: error.details.map(d => d.message)
            });
        }

        const decoded = jwt.verify(value.token, JWT_SECRET);
        const userId = Number(decoded.sub);
        const user = users.find(u => u.id === userId);

        if (!user) {
            return res.status(400).json({
                success: false,
                error: 'Token inválido'
            });
        }

        user.passwordHash = await bcrypt.hash(value.newPassword, BCRYPT_ROUNDS);

        return res.json({
            success: true,
            message: 'Senha redefinida com sucesso'
        });
    } catch (error) {
        return res.status(400).json({
            success: false,
            error: 'Token inválido ou expirado'
        });
    }
});

// Listar usuários (apenas admin)
router.get('/users', (req, res) => {
    try {
        const authResult = getUserFromToken(req);
        if (authResult.error) {
            return res.status(authResult.status).json({
                success: false,
                error: authResult.error
            });
        }

        if (authResult.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                error: 'Acesso negado'
            });
        }

        const usersList = users.map(sanitizeUser);

        return res.json({
            success: true,
            users: usersList
        });
    } catch (error) {
        console.error('Erro ao listar usuários:', error);
        return res.status(500).json({
            success: false,
            error: 'Erro interno do servidor'
        });
    }
});

module.exports = router;
