const express = require('express');
const router = express.Router();

// Simulação de banco de dados de pagamentos
const payments = [
    {
        id: 1,
        orderId: 1,
        amount: 150000,
        method: 'multicaixa',
        reference: 'MC123456789ABC',
        status: 'pending',
        commission: 15000,
        sellerAmount: 135000,
        createdAt: '2024-12-15T10:00:00Z',
        updatedAt: '2024-12-15T10:00:00Z'
    },
    {
        id: 2,
        orderId: 2,
        amount: 250000,
        method: 'reference',
        reference: 'REF789012',
        status: 'completed',
        commission: 25000,
        sellerAmount: 225000,
        createdAt: '2024-12-14T14:30:00Z',
        updatedAt: '2024-12-14T15:00:00Z',
        completedAt: '2024-12-14T15:00:00Z'
    }
];

// Listar todos os pagamentos
router.get('/', (req, res) => {
    const { status, method, orderId } = req.query;
    
    let filteredPayments = [...payments];
    
    if (status) {
        filteredPayments = filteredPayments.filter(p => p.status === status);
    }
    
    if (method) {
        filteredPayments = filteredPayments.filter(p => p.method === method);
    }
    
    if (orderId) {
        filteredPayments = filteredPayments.filter(p => p.orderId == orderId);
    }
    
    res.json({
        success: true,
        payments: filteredPayments,
        total: filteredPayments.length
    });
});

// Buscar pagamento por ID
router.get('/:id', (req, res) => {
    const payment = payments.find(p => p.id == req.params.id);
    
    if (!payment) {
        return res.status(404).json({
            error: 'Pagamento não encontrado',
            message: 'O pagamento solicitado não existe'
        });
    }
    
    res.json({
        success: true,
        payment: payment
    });
});

// Criar novo pagamento
router.post('/', (req, res) => {
    const { orderId, amount, method } = req.body;
    
    const commission = amount * 0.1; // 10% de comissão
    const sellerAmount = amount - commission;
    
    const newPayment = {
        id: payments.length + 1,
        orderId: parseInt(orderId),
        amount: parseFloat(amount),
        method,
        reference: method === 'multicaixa' ? `MC${Date.now()}${Math.random().toString(36).substr(2, 5).toUpperCase()}` : `REF${Date.now()}`,
        status: 'pending',
        commission,
        sellerAmount,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };
    
    payments.push(newPayment);
    
    res.json({
        success: true,
        message: 'Pagamento criado com sucesso',
        payment: newPayment
    });
});

// Atualizar status do pagamento
router.patch('/:id/status', (req, res) => {
    const { status } = req.body;
    const payment = payments.find(p => p.id == req.params.id);
    
    if (!payment) {
        return res.status(404).json({
            error: 'Pagamento não encontrado',
            message: 'O pagamento solicitado não existe'
        });
    }
    
    payment.status = status;
    payment.updatedAt = new Date().toISOString();
    
    if (status === 'completed') {
        payment.completedAt = new Date().toISOString();
    }
    
    res.json({
        success: true,
        message: 'Status do pagamento atualizado com sucesso',
        payment: payment
    });
});

// Confirmar pagamento
router.post('/:id/confirm', (req, res) => {
    const payment = payments.find(p => p.id == req.params.id);
    
    if (!payment) {
        return res.status(404).json({
            error: 'Pagamento não encontrado',
            message: 'O pagamento solicitado não existe'
        });
    }
    
    if (payment.status !== 'pending') {
        return res.status(400).json({
            error: 'Status inválido',
            message: 'O pagamento não está pendente'
        });
    }
    
    payment.status = 'completed';
    payment.updatedAt = new Date().toISOString();
    payment.completedAt = new Date().toISOString();
    
    res.json({
        success: true,
        message: 'Pagamento confirmado com sucesso',
        payment: payment
    });
});

// Cancelar pagamento
router.post('/:id/cancel', (req, res) => {
    const { reason } = req.body;
    const payment = payments.find(p => p.id == req.params.id);
    
    if (!payment) {
        return res.status(404).json({
            error: 'Pagamento não encontrado',
            message: 'O pagamento solicitado não existe'
        });
    }
    
    if (payment.status === 'completed') {
        return res.status(400).json({
            error: 'Pagamento não pode ser cancelado',
            message: 'O pagamento já foi confirmado'
        });
    }
    
    payment.status = 'cancelled';
    payment.cancelReason = reason;
    payment.updatedAt = new Date().toISOString();
    
    res.json({
        success: true,
        message: 'Pagamento cancelado com sucesso',
        payment: payment
    });
});

// Estatísticas de pagamentos
router.get('/stats/overview', (req, res) => {
    const stats = {
        total: payments.length,
        totalAmount: payments.reduce((sum, p) => sum + p.amount, 0),
        totalCommission: payments.reduce((sum, p) => sum + p.commission, 0),
        byStatus: {
            pending: payments.filter(p => p.status === 'pending').length,
            completed: payments.filter(p => p.status === 'completed').length,
            cancelled: payments.filter(p => p.status === 'cancelled').length
        },
        byMethod: {
            multicaixa: payments.filter(p => p.method === 'multicaixa').length,
            reference: payments.filter(p => p.method === 'reference').length
        }
    };
    
    res.json({
        success: true,
        stats: stats
    });
});

// Relatório de pagamentos
router.get('/report', (req, res) => {
    const { startDate, endDate, method } = req.query;
    
    let filteredPayments = [...payments];
    
    if (startDate) {
        filteredPayments = filteredPayments.filter(p => new Date(p.createdAt) >= new Date(startDate));
    }
    
    if (endDate) {
        filteredPayments = filteredPayments.filter(p => new Date(p.createdAt) <= new Date(endDate));
    }
    
    if (method) {
        filteredPayments = filteredPayments.filter(p => p.method === method);
    }
    
    const report = {
        period: {
            startDate: startDate || 'N/A',
            endDate: endDate || 'N/A'
        },
        summary: {
            totalPayments: filteredPayments.length,
            totalAmount: filteredPayments.reduce((sum, p) => sum + p.amount, 0),
            totalCommission: filteredPayments.reduce((sum, p) => sum + p.commission, 0),
            averageAmount: filteredPayments.length > 0 ? filteredPayments.reduce((sum, p) => sum + p.amount, 0) / filteredPayments.length : 0
        },
        payments: filteredPayments
    };
    
    res.json({
        success: true,
        report: report
    });
});

module.exports = router; 