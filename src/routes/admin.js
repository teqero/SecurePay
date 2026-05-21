const express = require('express');
const router = express.Router();

// Configurações do sistema (simuladas)
let systemConfig = {
    commissionRate: 10, // Taxa de comissão em %
    minDeliveryFee: 2000, // Taxa mínima de entrega em AOA
    maxDeliveryFee: 15000, // Taxa máxima de entrega em AOA
    escrowTimeout: 72, // Tempo limite de escrow em horas
    multicaixaFee: 100, // Taxa Multicaixa
    emisFee: 150, // Taxa EMIS
    multicaixaTimeout: 30, // Tempo limite Multicaixa em minutos
    emisTimeout: 45 // Tempo limite EMIS em minutos
};

// Entregadores (simulados)
let deliveryPartners = [
    {
        id: 1,
        name: 'Carlos Mendes',
        phone: '923000001',
        email: 'carlos@delivery.ao',
        zone: 'Luanda Centro',
        deliveryFee: 5000,
        status: 'active',
        rating: 4.8,
        totalDeliveries: 156
    },
    {
        id: 2,
        name: 'António Silva',
        phone: '923000002',
        email: 'antonio@delivery.ao',
        zone: 'Talatona',
        deliveryFee: 7500,
        status: 'active',
        rating: 4.9,
        totalDeliveries: 203
    },
    {
        id: 3,
        name: 'Manuel Costa',
        phone: '923000003',
        email: 'manuel@delivery.ao',
        zone: 'Viana',
        deliveryFee: 6000,
        status: 'active',
        rating: 4.7,
        totalDeliveries: 89
    }
];

// Transações em escrow (simuladas)
let escrowTransactions = [
    {
        id: 'TXN002',
        product: 'Laptop Dell Inspiron',
        buyer: 'Pedro Costa',
        seller: 'Ana Oliveira',
        amount: 75000,
        deliveryFee: 5000,
        commission: 7500,
        totalAmount: 87500,
        status: 'escrow',
        deliveryPartner: 'Carlos Mendes',
        createdAt: new Date(Date.now() - 3600000).toISOString(),
        expiresAt: new Date(Date.now() + 71 * 3600000).toISOString()
    },
    {
        id: 'TXN004',
        product: 'iPhone 15 Pro',
        buyer: 'João Silva',
        seller: 'Maria Santos',
        amount: 200000,
        deliveryFee: 7500,
        commission: 20000,
        totalAmount: 227500,
        status: 'escrow',
        deliveryPartner: 'António Silva',
        createdAt: new Date(Date.now() - 7200000).toISOString(),
        expiresAt: new Date(Date.now() + 70 * 3600000).toISOString()
    }
];

// Obter configurações do sistema
router.get('/config', (req, res) => {
    res.json({
        success: true,
        config: systemConfig
    });
});

// Atualizar configurações do sistema
router.put('/config', (req, res) => {
    try {
        const { commissionRate, minDeliveryFee, maxDeliveryFee, escrowTimeout } = req.body;
        
        // Validar dados
        if (commissionRate !== undefined) {
            if (commissionRate < 0 || commissionRate > 50) {
                return res.status(400).json({
                    success: false,
                    error: 'Taxa de comissão deve estar entre 0% e 50%'
                });
            }
            systemConfig.commissionRate = commissionRate;
        }
        
        if (minDeliveryFee !== undefined) {
            if (minDeliveryFee < 0) {
                return res.status(400).json({
                    success: false,
                    error: 'Taxa mínima de entrega deve ser maior que 0'
                });
            }
            systemConfig.minDeliveryFee = minDeliveryFee;
        }
        
        if (maxDeliveryFee !== undefined) {
            if (maxDeliveryFee < minDeliveryFee) {
                return res.status(400).json({
                    success: false,
                    error: 'Taxa máxima de entrega deve ser maior que a mínima'
                });
            }
            systemConfig.maxDeliveryFee = maxDeliveryFee;
        }
        
        if (escrowTimeout !== undefined) {
            if (escrowTimeout < 1 || escrowTimeout > 168) {
                return res.status(400).json({
                    success: false,
                    error: 'Tempo limite de escrow deve estar entre 1 e 168 horas'
                });
            }
            systemConfig.escrowTimeout = escrowTimeout;
        }
        
        res.json({
            success: true,
            message: 'Configurações atualizadas com sucesso',
            config: systemConfig
        });
        
    } catch (error) {
        console.error('Erro ao atualizar configurações:', error);
        res.status(500).json({
            success: false,
            error: 'Erro interno do servidor'
        });
    }
});

// Listar entregadores
router.get('/delivery-partners', (req, res) => {
    res.json({
        success: true,
        partners: deliveryPartners,
        total: deliveryPartners.length
    });
});

// Adicionar entregador
router.post('/delivery-partners', (req, res) => {
    try {
        const { name, phone, email, zone, deliveryFee } = req.body;
        
        if (!name || !phone || !email || !zone || !deliveryFee) {
            return res.status(400).json({
                success: false,
                error: 'Todos os campos são obrigatórios'
            });
        }
        
        if (deliveryFee < systemConfig.minDeliveryFee || deliveryFee > systemConfig.maxDeliveryFee) {
            return res.status(400).json({
                success: false,
                error: `Taxa de entrega deve estar entre AOA ${systemConfig.minDeliveryFee} e AOA ${systemConfig.maxDeliveryFee}`
            });
        }
        
        const newPartner = {
            id: deliveryPartners.length + 1,
            name,
            phone,
            email,
            zone,
            deliveryFee,
            status: 'active',
            rating: 0,
            totalDeliveries: 0
        };
        
        deliveryPartners.push(newPartner);
        
        res.json({
            success: true,
            message: 'Entregador adicionado com sucesso',
            partner: newPartner
        });
        
    } catch (error) {
        console.error('Erro ao adicionar entregador:', error);
        res.status(500).json({
            success: false,
            error: 'Erro interno do servidor'
        });
    }
});

// Atualizar entregador
router.put('/delivery-partners/:id', (req, res) => {
    try {
        const { id } = req.params;
        const { name, phone, email, zone, deliveryFee, status } = req.body;
        
        const partnerIndex = deliveryPartners.findIndex(p => p.id == id);
        
        if (partnerIndex === -1) {
            return res.status(404).json({
                success: false,
                error: 'Entregador não encontrado'
            });
        }
        
        const partner = deliveryPartners[partnerIndex];
        
        if (name) partner.name = name;
        if (phone) partner.phone = phone;
        if (email) partner.email = email;
        if (zone) partner.zone = zone;
        if (deliveryFee !== undefined) {
            if (deliveryFee < systemConfig.minDeliveryFee || deliveryFee > systemConfig.maxDeliveryFee) {
                return res.status(400).json({
                    success: false,
                    error: `Taxa de entrega deve estar entre AOA ${systemConfig.minDeliveryFee} e AOA ${systemConfig.maxDeliveryFee}`
                });
            }
            partner.deliveryFee = deliveryFee;
        }
        if (status) partner.status = status;
        
        res.json({
            success: true,
            message: 'Entregador atualizado com sucesso',
            partner
        });
        
    } catch (error) {
        console.error('Erro ao atualizar entregador:', error);
        res.status(500).json({
            success: false,
            error: 'Erro interno do servidor'
        });
    }
});

// Listar transações em escrow
router.get('/escrow-transactions', (req, res) => {
    res.json({
        success: true,
        transactions: escrowTransactions,
        total: escrowTransactions.length
    });
});

// Liberar fundos do escrow (após confirmação do comprador)
router.post('/escrow-transactions/:id/release', (req, res) => {
    try {
        const { id } = req.params;
        const { confirmedBy } = req.body;
        
        const transaction = escrowTransactions.find(t => t.id === id);
        
        if (!transaction) {
            return res.status(404).json({
                success: false,
                error: 'Transação não encontrada'
            });
        }
        
        if (transaction.status !== 'escrow') {
            return res.status(400).json({
                success: false,
                error: 'Transação não está em escrow'
            });
        }
        
        // Simular liberação de fundos
        transaction.status = 'completed';
        transaction.completedAt = new Date().toISOString();
        transaction.confirmedBy = confirmedBy;
        
        // Calcular valores para liberação
        const sellerAmount = transaction.amount - transaction.commission;
        const deliveryAmount = transaction.deliveryFee;
        
        res.json({
            success: true,
            message: 'Fundos liberados com sucesso',
            transaction: {
                ...transaction,
                sellerAmount,
                deliveryAmount,
                commission: transaction.commission
            }
        });
        
    } catch (error) {
        console.error('Erro ao liberar fundos:', error);
        res.status(500).json({
            success: false,
            error: 'Erro interno do servidor'
        });
    }
});

// Cancelar transação em escrow
router.post('/escrow-transactions/:id/cancel', (req, res) => {
    try {
        const { id } = req.params;
        const { reason } = req.body;
        
        const transaction = escrowTransactions.find(t => t.id === id);
        
        if (!transaction) {
            return res.status(404).json({
                success: false,
                error: 'Transação não encontrada'
            });
        }
        
        if (transaction.status !== 'escrow') {
            return res.status(400).json({
                success: false,
                error: 'Transação não está em escrow'
            });
        }
        
        transaction.status = 'cancelled';
        transaction.cancelledAt = new Date().toISOString();
        transaction.cancelReason = reason;
        
        res.json({
            success: true,
            message: 'Transação cancelada com sucesso',
            transaction
        });
        
    } catch (error) {
        console.error('Erro ao cancelar transação:', error);
        res.status(500).json({
            success: false,
            error: 'Erro interno do servidor'
        });
    }
});

// Calcular taxas para uma transação
router.post('/calculate-fees', (req, res) => {
    try {
        const { amount, deliveryZone } = req.body;
        
        if (!amount || amount <= 0) {
            return res.status(400).json({
                success: false,
                error: 'Valor deve ser maior que 0'
            });
        }
        
        // Calcular comissão
        const commission = (amount * systemConfig.commissionRate) / 100;
        
        // Encontrar entregador para a zona
        const deliveryPartner = deliveryPartners.find(p => 
            p.zone.toLowerCase().includes(deliveryZone.toLowerCase()) && p.status === 'active'
        );
        
        const deliveryFee = deliveryPartner ? deliveryPartner.deliveryFee : systemConfig.minDeliveryFee;
        
        // Calcular total
        const totalAmount = amount + deliveryFee;
        
        res.json({
            success: true,
            calculation: {
                productAmount: amount,
                commission: commission,
                deliveryFee: deliveryFee,
                totalAmount: totalAmount,
                deliveryPartner: deliveryPartner ? deliveryPartner.name : null
            }
        });
        
    } catch (error) {
        console.error('Erro ao calcular taxas:', error);
        res.status(500).json({
            success: false,
            error: 'Erro interno do servidor'
        });
    }
});

// Estatísticas do sistema
router.get('/statistics', (req, res) => {
    const totalTransactions = 1247;
    const totalVolume = 2500000;
    const escrowAmount = escrowTransactions.reduce((sum, t) => sum + t.totalAmount, 0);
    const successRate = 99.8;
    
    res.json({
        success: true,
        statistics: {
            totalTransactions,
            totalVolume,
            escrowAmount,
            successRate,
            activeDeliveryPartners: deliveryPartners.filter(p => p.status === 'active').length,
            pendingEscrowTransactions: escrowTransactions.filter(t => t.status === 'escrow').length
        }
    });
});

// Testar conexões de pagamento
router.post('/test-connections', async (req, res) => {
    try {
        // Simular teste de conexões
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        res.json({
            success: true,
            connections: {
                multicaixa: {
                    status: 'connected',
                    responseTime: '1.2s',
                    lastTest: new Date().toISOString()
                },
                emis: {
                    status: 'connected',
                    responseTime: '1.8s',
                    lastTest: new Date().toISOString()
                }
            }
        });
        
    } catch (error) {
        console.error('Erro ao testar conexões:', error);
        res.status(500).json({
            success: false,
            error: 'Erro interno do servidor'
        });
    }
});

module.exports = router; 