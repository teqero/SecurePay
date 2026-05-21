const express = require('express');
const router = express.Router();

// Simulação de banco de dados de pedidos
const orders = [
    {
        id: 1,
        orderNumber: 'SP001',
        buyerId: 3,
        sellerId: 2,
        productId: 1,
        quantity: 1,
        unitPrice: 150000,
        totalAmount: 150000,
        commission: 15000,
        sellerAmount: 135000,
        status: 'pending_payment',
        paymentMethod: 'multicaixa',
        reference: 'REF123456',
        createdAt: '2024-12-15T10:00:00Z',
        updatedAt: '2024-12-15T10:00:00Z'
    },
    {
        id: 2,
        orderNumber: 'SP002',
        buyerId: 3,
        sellerId: 2,
        productId: 2,
        quantity: 1,
        unitPrice: 250000,
        totalAmount: 250000,
        commission: 25000,
        sellerAmount: 225000,
        status: 'paid',
        paymentMethod: 'reference',
        reference: 'REF789012',
        createdAt: '2024-12-14T14:30:00Z',
        updatedAt: '2024-12-14T15:00:00Z'
    }
];

// Listar todos os pedidos
router.get('/', (req, res) => {
    const { status, userId, role } = req.query;
    
    let filteredOrders = [...orders];
    
    // Filtrar por status
    if (status) {
        filteredOrders = filteredOrders.filter(order => order.status === status);
    }
    
    // Filtrar por usuário (comprador ou vendedor)
    if (userId && role) {
        if (role === 'comprador') {
            filteredOrders = filteredOrders.filter(order => order.buyerId == userId);
        } else if (role === 'vendedor') {
            filteredOrders = filteredOrders.filter(order => order.sellerId == userId);
        }
    }
    
    res.json({
        success: true,
        orders: filteredOrders,
        total: filteredOrders.length
    });
});

// Buscar pedido por ID
router.get('/:id', (req, res) => {
    const order = orders.find(o => o.id == req.params.id);
    
    if (!order) {
        return res.status(404).json({
            error: 'Pedido não encontrado',
            message: 'O pedido solicitado não existe'
        });
    }
    
    res.json({
        success: true,
        order: order
    });
});

// Criar novo pedido
router.post('/', (req, res) => {
    const { buyerId, sellerId, productId, quantity, unitPrice, paymentMethod } = req.body;
    
    const totalAmount = quantity * unitPrice;
    const commission = totalAmount * 0.1; // 10% de comissão
    const sellerAmount = totalAmount - commission;
    
    const newOrder = {
        id: orders.length + 1,
        orderNumber: `SP${String(orders.length + 1).padStart(3, '0')}`,
        buyerId,
        sellerId,
        productId,
        quantity,
        unitPrice,
        totalAmount,
        commission,
        sellerAmount,
        status: 'pending_payment',
        paymentMethod,
        reference: `REF${Date.now()}`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };
    
    orders.push(newOrder);
    
    res.json({
        success: true,
        message: 'Pedido criado com sucesso',
        order: newOrder
    });
});

// Atualizar status do pedido
router.put('/:id/status', (req, res) => {
    const { status } = req.body;
    const order = orders.find(o => o.id == req.params.id);
    
    if (!order) {
        return res.status(404).json({
            error: 'Pedido não encontrado',
            message: 'O pedido solicitado não existe'
        });
    }
    
    order.status = status;
    order.updatedAt = new Date().toISOString();
    
    res.json({
        success: true,
        message: 'Status do pedido atualizado com sucesso',
        order: order
    });
});

// Confirmar pagamento
router.post('/:id/confirm-payment', (req, res) => {
    const order = orders.find(o => o.id == req.params.id);
    
    if (!order) {
        return res.status(404).json({
            error: 'Pedido não encontrado',
            message: 'O pedido solicitado não existe'
        });
    }
    
    if (order.status !== 'pending_payment') {
        return res.status(400).json({
            error: 'Status inválido',
            message: 'O pedido não está aguardando pagamento'
        });
    }
    
    order.status = 'paid';
    order.updatedAt = new Date().toISOString();
    
    res.json({
        success: true,
        message: 'Pagamento confirmado com sucesso',
        order: order
    });
});

// Liberar pagamento para o vendedor
router.post('/:id/release-payment', (req, res) => {
    const order = orders.find(o => o.id == req.params.id);
    
    if (!order) {
        return res.status(404).json({
            error: 'Pedido não encontrado',
            message: 'O pedido solicitado não existe'
        });
    }
    
    if (order.status !== 'paid') {
        return res.status(400).json({
            error: 'Status inválido',
            message: 'O pedido não foi pago ainda'
        });
    }
    
    order.status = 'payment_released';
    order.updatedAt = new Date().toISOString();
    
    res.json({
        success: true,
        message: 'Pagamento liberado para o vendedor com sucesso',
        order: order
    });
});

// Cancelar pedido
router.post('/:id/cancel', (req, res) => {
    const { reason } = req.body;
    const order = orders.find(o => o.id == req.params.id);
    
    if (!order) {
        return res.status(404).json({
            error: 'Pedido não encontrado',
            message: 'O pedido solicitado não existe'
        });
    }
    
    if (order.status === 'payment_released') {
        return res.status(400).json({
            error: 'Pedido não pode ser cancelado',
            message: 'O pagamento já foi liberado para o vendedor'
        });
    }
    
    order.status = 'cancelled';
    order.cancelReason = reason;
    order.updatedAt = new Date().toISOString();
    
    res.json({
        success: true,
        message: 'Pedido cancelado com sucesso',
        order: order
    });
});

module.exports = router; 