const express = require('express');
const Joi = require('joi');
const {
    ANGOLA_PAYMENT_METHODS,
    PAYMENT_METHOD_IDS,
    findPaymentMethod
} = require('../config/angolaPayments');

const router = express.Router();

const PAYMENT_STATUSES = [
    'pending',
    'processing',
    'held_in_escrow',
    'completed',
    'failed',
    'cancelled',
    'refunded',
    'disputed'
];

const createPaymentSchema = Joi.object({
    orderId: Joi.alternatives().try(Joi.number().integer().positive(), Joi.string().trim().min(1)).required(),
    amount: Joi.number().positive().precision(2).required(),
    method: Joi.string().valid(...PAYMENT_METHOD_IDS).required(),
    customerPhone: Joi.string().trim().min(6).max(20).allow('', null),
    customerEmail: Joi.string().email({ tlds: { allow: false } }).allow('', null),
    description: Joi.string().trim().min(3).max(180).allow('', null)
});

const updateStatusSchema = Joi.object({
    status: Joi.string().valid(...PAYMENT_STATUSES).required()
});

function calculateEscrow(amount) {
    const normalizedAmount = Number(amount);
    const commission = Math.round(normalizedAmount * 0.10 * 100) / 100;
    const sellerAmount = Math.round((normalizedAmount - commission) * 100) / 100;

    return {
        amount: normalizedAmount,
        commission,
        sellerAmount
    };
}

function generateReference(method) {
    const prefix = {
        multicaixa_express: 'MCX',
        multicaixa_reference: 'REF',
        emis_qr: 'QR',
        unitel_money: 'UTM',
        afrimoney: 'AFM',
        bank_transfer: 'TRF',
        cash_deposit: 'DEP'
    }[method] || 'SP';

    return `${prefix}${Date.now()}${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
}

// Simulação de banco de dados de pagamentos
const payments = [
    {
        id: 1,
        orderId: 1,
        amount: 150000,
        method: 'multicaixa_express',
        provider: 'EMIS',
        reference: 'MC123456789ABC',
        status: 'held_in_escrow',
        commission: 15000,
        sellerAmount: 135000,
        createdAt: '2024-12-15T10:00:00Z',
        updatedAt: '2024-12-15T10:00:00Z'
    },
    {
        id: 2,
        orderId: 2,
        amount: 250000,
        method: 'multicaixa_reference',
        provider: 'EMIS',
        reference: 'REF789012',
        status: 'completed',
        commission: 25000,
        sellerAmount: 225000,
        createdAt: '2024-12-14T14:30:00Z',
        updatedAt: '2024-12-14T15:00:00Z',
        completedAt: '2024-12-14T15:00:00Z'
    }
];

// Métodos de pagamento suportados em Angola
router.get('/methods', (req, res) => {
    const { status, type } = req.query;
    let methods = [...ANGOLA_PAYMENT_METHODS];

    if (status) {
        methods = methods.filter(method => method.integrationStatus === status);
    }

    if (type) {
        methods = methods.filter(method => method.type === type);
    }

    return res.json({
        success: true,
        currency: 'AOA',
        escrowPolicy: {
            commissionRate: 0.10,
            releaseRule: 'O valor fica retido em escrow ate confirmacao de entrega ou resolucao de disputa.'
        },
        methods,
        total: methods.length
    });
});

router.get('/methods/:id', (req, res) => {
    const method = findPaymentMethod(req.params.id);

    if (!method) {
        return res.status(404).json({
            success: false,
            error: 'Método de pagamento não encontrado'
        });
    }

    return res.json({
        success: true,
        method
    });
});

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
    
    return res.json({
        success: true,
        payments: filteredPayments,
        total: filteredPayments.length
    });
});

// Estatísticas de pagamentos
router.get('/stats/overview', (req, res) => {
    const stats = {
        total: payments.length,
        totalAmount: payments.reduce((sum, p) => sum + p.amount, 0),
        totalCommission: payments.reduce((sum, p) => sum + p.commission, 0),
        byStatus: PAYMENT_STATUSES.reduce((acc, status) => {
            acc[status] = payments.filter(p => p.status === status).length;
            return acc;
        }, {}),
        byMethod: PAYMENT_METHOD_IDS.reduce((acc, method) => {
            acc[method] = payments.filter(p => p.method === method).length;
            return acc;
        }, {})
    };

    return res.json({
        success: true,
        stats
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
    
    return res.json({
        success: true,
        report
    });
});

// Buscar pagamento por ID
router.get('/:id', (req, res) => {
    const payment = payments.find(p => p.id == req.params.id);
    
    if (!payment) {
        return res.status(404).json({
            success: false,
            error: 'Pagamento não encontrado',
            message: 'O pagamento solicitado não existe'
        });
    }
    
    return res.json({
        success: true,
        payment: payment
    });
});

// Criar novo pagamento
router.post('/', (req, res) => {
    const { error, value } = createPaymentSchema.validate(req.body, { abortEarly: false });
    if (error) {
        return res.status(400).json({
            success: false,
            error: 'Dados inválidos',
            details: error.details.map(detail => detail.message)
        });
    }

    const paymentMethod = findPaymentMethod(value.method);
    const escrowAmounts = calculateEscrow(value.amount);
    
    const newPayment = {
        id: payments.length + 1,
        orderId: Number.isNaN(Number(value.orderId)) ? value.orderId : Number(value.orderId),
        amount: escrowAmounts.amount,
        method: value.method,
        provider: paymentMethod.provider,
        reference: generateReference(value.method),
        status: 'pending',
        commission: escrowAmounts.commission,
        sellerAmount: escrowAmounts.sellerAmount,
        currency: paymentMethod.currency,
        escrow: {
            held: true,
            releaseRule: 'Liberar apenas apos entrega confirmada ou decisao administrativa de disputa.'
        },
        customerPhone: value.customerPhone || null,
        customerEmail: value.customerEmail || null,
        description: value.description || paymentMethod.description,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };
    
    payments.push(newPayment);
    
    return res.status(201).json({
        success: true,
        message: 'Pagamento criado com sucesso',
        payment: newPayment
    });
});

// Atualizar status do pagamento
router.patch('/:id/status', (req, res) => {
    const { error, value } = updateStatusSchema.validate(req.body);
    if (error) {
        return res.status(400).json({
            success: false,
            error: 'Status inválido',
            allowedStatuses: PAYMENT_STATUSES
        });
    }

    const payment = payments.find(p => p.id == req.params.id);
    
    if (!payment) {
        return res.status(404).json({
            success: false,
            error: 'Pagamento não encontrado',
            message: 'O pagamento solicitado não existe'
        });
    }
    
    payment.status = value.status;
    payment.updatedAt = new Date().toISOString();
    
    if (value.status === 'completed') {
        payment.completedAt = new Date().toISOString();
    }
    
    return res.json({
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
            success: false,
            error: 'Pagamento não encontrado',
            message: 'O pagamento solicitado não existe'
        });
    }
    
    if (payment.status !== 'pending') {
        return res.status(400).json({
            success: false,
            error: 'Status inválido',
            message: 'O pagamento não está pendente'
        });
    }
    
    payment.status = 'held_in_escrow';
    payment.updatedAt = new Date().toISOString();
    payment.escrowHeldAt = new Date().toISOString();
    
    return res.json({
        success: true,
        message: 'Pagamento confirmado e retido em escrow com sucesso',
        payment: payment
    });
});

// Cancelar pagamento
router.post('/:id/cancel', (req, res) => {
    const { reason } = req.body;
    const payment = payments.find(p => p.id == req.params.id);
    
    if (!payment) {
        return res.status(404).json({
            success: false,
            error: 'Pagamento não encontrado',
            message: 'O pagamento solicitado não existe'
        });
    }
    
    if (payment.status === 'completed') {
        return res.status(400).json({
            success: false,
            error: 'Pagamento não pode ser cancelado',
            message: 'O pagamento já foi confirmado'
        });
    }
    
    payment.status = 'cancelled';
    payment.cancelReason = reason;
    payment.updatedAt = new Date().toISOString();
    
    return res.json({
        success: true,
        message: 'Pagamento cancelado com sucesso',
        payment: payment
    });
});

module.exports = router; 