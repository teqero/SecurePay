const express = require('express');
const router = express.Router();

// Simulação de banco de dados de usuários
const users = [
    {
        id: 1,
        email: 'admin@securepay.com',
        name: 'Administrador',
        role: 'admin',
        status: 'active',
        phone: '+244 912 345 678',
        address: 'Luanda, Angola',
        createdAt: '2024-01-01T00:00:00Z'
    },
    {
        id: 2,
        email: 'vendedor@securepay.com',
        name: 'João Vendedor',
        role: 'vendedor',
        status: 'active',
        phone: '+244 912 345 679',
        address: 'Benguela, Angola',
        createdAt: '2024-01-02T00:00:00Z'
    },
    {
        id: 3,
        email: 'comprador@securepay.com',
        name: 'Maria Compradora',
        role: 'comprador',
        status: 'active',
        phone: '+244 912 345 680',
        address: 'Huambo, Angola',
        createdAt: '2024-01-03T00:00:00Z'
    },
    {
        id: 4,
        email: 'entregador@securepay.com',
        name: 'Pedro Entregador',
        role: 'entregador',
        status: 'active',
        phone: '+244 912 345 681',
        address: 'Lobito, Angola',
        createdAt: '2024-01-04T00:00:00Z'
    },
    {
        id: 5,
        email: 'funcionario@securepay.com',
        name: 'Ana Funcionária',
        role: 'funcionario',
        status: 'active',
        phone: '+244 912 345 682',
        address: 'Lubango, Angola',
        createdAt: '2024-01-05T00:00:00Z'
    }
];

// Listar todos os usuários
router.get('/', (req, res) => {
    const { role, status } = req.query;
    
    let filteredUsers = [...users];
    
    if (role) {
        filteredUsers = filteredUsers.filter(user => user.role === role);
    }
    
    if (status) {
        filteredUsers = filteredUsers.filter(user => user.status === status);
    }
    
    res.json({
        success: true,
        users: filteredUsers,
        total: filteredUsers.length
    });
});

// Buscar usuário por ID
router.get('/:id', (req, res) => {
    const user = users.find(u => u.id == req.params.id);
    
    if (!user) {
        return res.status(404).json({
            error: 'Usuário não encontrado',
            message: 'O usuário solicitado não existe'
        });
    }
    
    res.json({
        success: true,
        user: user
    });
});

// Criar novo usuário
router.post('/', (req, res) => {
    const { name, email, role, phone, address } = req.body;
    
    const existingUser = users.find(u => u.email === email);
    if (existingUser) {
        return res.status(400).json({
            error: 'Email já cadastrado',
            message: 'Este email já está sendo usado por outro usuário'
        });
    }
    
    const newUser = {
        id: users.length + 1,
        name,
        email,
        role: role || 'comprador',
        status: 'active',
        phone,
        address,
        createdAt: new Date().toISOString()
    };
    
    users.push(newUser);
    
    res.json({
        success: true,
        message: 'Usuário criado com sucesso',
        user: newUser
    });
});

// Atualizar usuário
router.put('/:id', (req, res) => {
    const { name, email, role, status, phone, address } = req.body;
    const user = users.find(u => u.id == req.params.id);
    
    if (!user) {
        return res.status(404).json({
            error: 'Usuário não encontrado',
            message: 'O usuário solicitado não existe'
        });
    }
    
    if (name) user.name = name;
    if (email) user.email = email;
    if (role) user.role = role;
    if (status) user.status = status;
    if (phone) user.phone = phone;
    if (address) user.address = address;
    
    res.json({
        success: true,
        message: 'Usuário atualizado com sucesso',
        user: user
    });
});

// Desativar/Ativar usuário
router.patch('/:id/status', (req, res) => {
    const { status } = req.body;
    const user = users.find(u => u.id == req.params.id);
    
    if (!user) {
        return res.status(404).json({
            error: 'Usuário não encontrado',
            message: 'O usuário solicitado não existe'
        });
    }
    
    user.status = status;
    
    res.json({
        success: true,
        message: `Usuário ${status === 'active' ? 'ativado' : 'desativado'} com sucesso`,
        user: user
    });
});

// Deletar usuário
router.delete('/:id', (req, res) => {
    const userIndex = users.findIndex(u => u.id == req.params.id);
    
    if (userIndex === -1) {
        return res.status(404).json({
            error: 'Usuário não encontrado',
            message: 'O usuário solicitado não existe'
        });
    }
    
    users.splice(userIndex, 1);
    
    res.json({
        success: true,
        message: 'Usuário deletado com sucesso'
    });
});

// Estatísticas de usuários
router.get('/stats/overview', (req, res) => {
    const stats = {
        total: users.length,
        byRole: {
            admin: users.filter(u => u.role === 'admin').length,
            vendedor: users.filter(u => u.role === 'vendedor').length,
            comprador: users.filter(u => u.role === 'comprador').length,
            entregador: users.filter(u => u.role === 'entregador').length,
            funcionario: users.filter(u => u.role === 'funcionario').length
        },
        byStatus: {
            active: users.filter(u => u.status === 'active').length,
            inactive: users.filter(u => u.status === 'inactive').length
        }
    };
    
    res.json({
        success: true,
        stats: stats
    });
});

module.exports = router; 