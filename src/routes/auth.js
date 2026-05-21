const express = require('express');
const router = express.Router();

// Simulação de banco de dados de usuários
let users = [
    {
        id: 1,
        firstName: 'João',
        lastName: 'Silva',
        email: 'admin@securepay.ao',
        password: 'admin123',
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
        password: 'vendedor123',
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
        password: 'entregador123',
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
        password: 'comprador123',
        phone: '923000003',
        role: 'buyer',
        status: 'active',
        address: 'Rua das Flores, 123 - Luanda',
        createdAt: '2024-01-04T00:00:00Z',
        lastLogin: '2024-12-15T07:15:00Z'
    }
];

// Login
router.post('/login', (req, res) => {
    try {
        const { email, password, remember } = req.body;
        
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                error: 'Email e senha são obrigatórios'
            });
        }
        
        // Buscar usuário
        const user = users.find(u => u.email === email && u.password === password);
        
        if (!user) {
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
        
        // Atualizar último login
        user.lastLogin = new Date().toISOString();
        
        // Gerar token simples (em produção, usar JWT)
        const token = `token_${user.id}_${Date.now()}`;
        
        // Preparar dados do usuário (sem senha)
        const userData = {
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
        
        res.json({
            success: true,
            message: 'Login realizado com sucesso',
            token: token,
            user: userData
        });
        
    } catch (error) {
        console.error('Erro no login:', error);
        res.status(500).json({
            success: false,
            error: 'Erro interno do servidor'
        });
    }
});

// Registro
router.post('/register', (req, res) => {
    try {
        const {
            firstName,
            lastName,
            email,
            phone,
            accountType,
            password,
            confirmPassword,
            zone,
            deliveryFee,
            storeName,
            storeDescription,
            category,
            address
        } = req.body;
        
        // Validações básicas
        if (!firstName || !lastName || !email || !phone || !accountType || !password) {
            return res.status(400).json({
                success: false,
                error: 'Todos os campos obrigatórios devem ser preenchidos'
            });
        }
        
        if (password !== confirmPassword) {
            return res.status(400).json({
                success: false,
                error: 'As senhas não coincidem'
            });
        }
        
        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                error: 'A senha deve ter pelo menos 8 caracteres'
            });
        }
        
        // Verificar se email já existe
        const existingUser = users.find(u => u.email === email);
        if (existingUser) {
            return res.status(409).json({
                success: false,
                error: 'Email já está em uso'
            });
        }
        
        // Validações específicas por tipo de conta
        if (accountType === 'delivery') {
            if (!zone || !deliveryFee) {
                return res.status(400).json({
                    success: false,
                    error: 'Para entregadores, zona e taxa de entrega são obrigatórios'
                });
            }
            
            if (deliveryFee < 2000 || deliveryFee > 15000) {
                return res.status(400).json({
                    success: false,
                    error: 'Taxa de entrega deve estar entre AOA 2.000 e AOA 15.000'
                });
            }
        }
        
        if (accountType === 'seller') {
            if (!zone || !storeName) {
                return res.status(400).json({
                    success: false,
                    error: 'Para vendedores, zona e nome da loja são obrigatórios'
                });
            }
        }
        
        // Criar novo usuário
        const newUser = {
            id: users.length + 1,
            firstName,
            lastName,
            email,
            phone,
            password,
            role: accountType,
            status: 'active',
            zone,
            deliveryFee: accountType === 'delivery' ? deliveryFee : null,
            storeName: accountType === 'seller' ? storeName : null,
            storeDescription: accountType === 'seller' ? storeDescription : null,
            category: accountType === 'seller' ? category : null,
            address: accountType === 'buyer' ? address : null,
            rating: accountType === 'delivery' ? 0 : null,
            totalDeliveries: accountType === 'delivery' ? 0 : null,
            createdAt: new Date().toISOString(),
            lastLogin: new Date().toISOString()
        };
        
        users.push(newUser);
        
        // Preparar dados do usuário (sem senha)
        const userData = {
            id: newUser.id,
            firstName: newUser.firstName,
            lastName: newUser.lastName,
            email: newUser.email,
            phone: newUser.phone,
            role: newUser.role,
            status: newUser.status,
            zone: newUser.zone,
            deliveryFee: newUser.deliveryFee,
            storeName: newUser.storeName,
            storeDescription: newUser.storeDescription,
            category: newUser.category,
            address: newUser.address,
            rating: newUser.rating,
            totalDeliveries: newUser.totalDeliveries,
            createdAt: newUser.createdAt,
            lastLogin: newUser.lastLogin
        };
        
        // Gerar token
        const token = `token_${newUser.id}_${Date.now()}`;
        
        res.status(201).json({
            success: true,
            message: 'Conta criada com sucesso',
            token: token,
            user: userData
        });
        
    } catch (error) {
        console.error('Erro no registro:', error);
        res.status(500).json({
            success: false,
            error: 'Erro interno do servidor'
        });
    }
});

// Logout
router.post('/logout', (req, res) => {
    try {
        // Em produção, invalidar token
        res.json({
            success: true,
            message: 'Logout realizado com sucesso'
        });
    } catch (error) {
        console.error('Erro no logout:', error);
        res.status(500).json({
            success: false,
            error: 'Erro interno do servidor'
        });
    }
});

// Verificar token (middleware)
router.get('/verify', (req, res) => {
    try {
        const token = req.headers.authorization?.replace('Bearer ', '');
        
        if (!token) {
            return res.status(401).json({
                success: false,
                error: 'Token não fornecido'
            });
        }
        
        // Em produção, verificar JWT
        const tokenParts = token.split('_');
        if (tokenParts.length !== 3) {
            return res.status(401).json({
                success: false,
                error: 'Token inválido'
            });
        }
        
        const userId = parseInt(tokenParts[1]);
        const user = users.find(u => u.id === userId);
        
        if (!user) {
            return res.status(401).json({
                success: false,
                error: 'Usuário não encontrado'
            });
        }
        
        if (user.status !== 'active') {
            return res.status(403).json({
                success: false,
                error: 'Conta desativada'
            });
        }
        
        // Preparar dados do usuário (sem senha)
        const userData = {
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
        
        res.json({
            success: true,
            user: userData
        });
        
    } catch (error) {
        console.error('Erro na verificação:', error);
        res.status(500).json({
            success: false,
            error: 'Erro interno do servidor'
        });
    }
});

// Alterar senha
router.put('/change-password', (req, res) => {
    try {
        const { currentPassword, newPassword, confirmPassword } = req.body;
        const token = req.headers.authorization?.replace('Bearer ', '');
        
        if (!token) {
            return res.status(401).json({
                success: false,
                error: 'Token não fornecido'
            });
        }
        
        const tokenParts = token.split('_');
        const userId = parseInt(tokenParts[1]);
        const user = users.find(u => u.id === userId);
        
        if (!user) {
            return res.status(401).json({
                success: false,
                error: 'Usuário não encontrado'
            });
        }
        
        if (user.password !== currentPassword) {
            return res.status(400).json({
                success: false,
                error: 'Senha atual incorreta'
            });
        }
        
        if (newPassword !== confirmPassword) {
            return res.status(400).json({
                success: false,
                error: 'As senhas não coincidem'
            });
        }
        
        if (newPassword.length < 8) {
            return res.status(400).json({
                success: false,
                error: 'A nova senha deve ter pelo menos 8 caracteres'
            });
        }
        
        user.password = newPassword;
        
        res.json({
            success: true,
            message: 'Senha alterada com sucesso'
        });
        
    } catch (error) {
        console.error('Erro ao alterar senha:', error);
        res.status(500).json({
            success: false,
            error: 'Erro interno do servidor'
        });
    }
});

// Esqueci a senha
router.post('/forgot-password', (req, res) => {
    try {
        const { email } = req.body;
        
        if (!email) {
            return res.status(400).json({
                success: false,
                error: 'Email é obrigatório'
            });
        }
        
        const user = users.find(u => u.email === email);
        
        if (!user) {
            return res.status(404).json({
                success: false,
                error: 'Email não encontrado'
            });
        }
        
        // Em produção, enviar email com link de reset
        res.json({
            success: true,
            message: 'Email de recuperação enviado com sucesso'
        });
        
    } catch (error) {
        console.error('Erro ao solicitar reset de senha:', error);
        res.status(500).json({
            success: false,
            error: 'Erro interno do servidor'
        });
    }
});

// Reset de senha
router.post('/reset-password', (req, res) => {
    try {
        const { token, newPassword, confirmPassword } = req.body;
        
        if (!token || !newPassword || !confirmPassword) {
            return res.status(400).json({
                success: false,
                error: 'Todos os campos são obrigatórios'
            });
        }
        
        if (newPassword !== confirmPassword) {
            return res.status(400).json({
                success: false,
                error: 'As senhas não coincidem'
            });
        }
        
        if (newPassword.length < 8) {
            return res.status(400).json({
                success: false,
                error: 'A nova senha deve ter pelo menos 8 caracteres'
            });
        }
        
        // Em produção, verificar token de reset
        res.json({
            success: true,
            message: 'Senha redefinida com sucesso'
        });
        
    } catch (error) {
        console.error('Erro ao resetar senha:', error);
        res.status(500).json({
            success: false,
            error: 'Erro interno do servidor'
        });
    }
});

// Listar usuários (apenas admin)
router.get('/users', (req, res) => {
    try {
        const token = req.headers.authorization?.replace('Bearer ', '');
        
        if (!token) {
            return res.status(401).json({
                success: false,
                error: 'Token não fornecido'
            });
        }
        
        const tokenParts = token.split('_');
        const userId = parseInt(tokenParts[1]);
        const user = users.find(u => u.id === userId);
        
        if (!user || user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                error: 'Acesso negado'
            });
        }
        
        // Preparar lista de usuários (sem senhas)
        const usersList = users.map(u => ({
            id: u.id,
            firstName: u.firstName,
            lastName: u.lastName,
            email: u.email,
            phone: u.phone,
            role: u.role,
            status: u.status,
            zone: u.zone,
            storeName: u.storeName,
            storeDescription: u.storeDescription,
            category: u.category,
            deliveryFee: u.deliveryFee,
            rating: u.rating,
            totalDeliveries: u.totalDeliveries,
            address: u.address,
            createdAt: u.createdAt,
            lastLogin: u.lastLogin
        }));
        
        res.json({
            success: true,
            users: usersList
        });
        
    } catch (error) {
        console.error('Erro ao listar usuários:', error);
        res.status(500).json({
            success: false,
            error: 'Erro interno do servidor'
        });
    }
});

module.exports = router; 