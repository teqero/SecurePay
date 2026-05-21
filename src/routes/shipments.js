const express = require('express');
const router = express.Router();

// Simulação de banco de dados de entregas
const shipments = [
    {
        id: 1,
        orderId: 1,
        trackingNumber: 'TRK123456789',
        carrier: 'DHL Express',
        status: 'pending',
        origin: 'Luanda, Angola',
        destination: 'Benguela, Angola',
        estimatedDelivery: '2024-12-18T00:00:00Z',
        actualDelivery: null,
        events: [
            {
                id: 1,
                status: 'order_created',
                description: 'Pedido criado',
                location: 'Luanda, Angola',
                timestamp: '2024-12-15T10:00:00Z'
            }
        ],
        createdAt: '2024-12-15T10:00:00Z',
        updatedAt: '2024-12-15T10:00:00Z'
    },
    {
        id: 2,
        orderId: 2,
        trackingNumber: 'TRK987654321',
        carrier: 'FedEx',
        status: 'in_transit',
        origin: 'Luanda, Angola',
        destination: 'Huambo, Angola',
        estimatedDelivery: '2024-12-17T00:00:00Z',
        actualDelivery: null,
        events: [
            {
                id: 1,
                status: 'order_created',
                description: 'Pedido criado',
                location: 'Luanda, Angola',
                timestamp: '2024-12-14T14:30:00Z'
            },
            {
                id: 2,
                status: 'picked_up',
                description: 'Encomenda recolhida',
                location: 'Luanda, Angola',
                timestamp: '2024-12-14T16:00:00Z'
            },
            {
                id: 3,
                status: 'in_transit',
                description: 'Em trânsito',
                location: 'Benguela, Angola',
                timestamp: '2024-12-15T08:00:00Z'
            }
        ],
        createdAt: '2024-12-14T14:30:00Z',
        updatedAt: '2024-12-15T08:00:00Z'
    }
];

// Listar todas as entregas
router.get('/', (req, res) => {
    const { status, orderId, carrier } = req.query;
    
    let filteredShipments = [...shipments];
    
    if (status) {
        filteredShipments = filteredShipments.filter(s => s.status === status);
    }
    
    if (orderId) {
        filteredShipments = filteredShipments.filter(s => s.orderId == orderId);
    }
    
    if (carrier) {
        filteredShipments = filteredShipments.filter(s => s.carrier === carrier);
    }
    
    res.json({
        success: true,
        shipments: filteredShipments,
        total: filteredShipments.length
    });
});

// Buscar entrega por ID
router.get('/:id', (req, res) => {
    const shipment = shipments.find(s => s.id == req.params.id);
    
    if (!shipment) {
        return res.status(404).json({
            error: 'Entrega não encontrada',
            message: 'A entrega solicitada não existe'
        });
    }
    
    res.json({
        success: true,
        shipment: shipment
    });
});

// Buscar entrega por número de rastreamento
router.get('/tracking/:trackingNumber', (req, res) => {
    const { trackingNumber } = req.params;
    const shipment = shipments.find(s => s.trackingNumber === trackingNumber);
    
    if (!shipment) {
        return res.status(404).json({
            error: 'Entrega não encontrada',
            message: 'Número de rastreamento não encontrado'
        });
    }
    
    res.json({
        success: true,
        shipment: shipment
    });
});

// Criar nova entrega
router.post('/', (req, res) => {
    const { orderId, carrier, origin, destination, estimatedDelivery } = req.body;
    
    const newShipment = {
        id: shipments.length + 1,
        orderId: parseInt(orderId),
        trackingNumber: `TRK${Date.now()}${Math.random().toString(36).substr(2, 3).toUpperCase()}`,
        carrier,
        status: 'pending',
        origin,
        destination,
        estimatedDelivery,
        actualDelivery: null,
        events: [
            {
                id: 1,
                status: 'order_created',
                description: 'Pedido criado',
                location: origin,
                timestamp: new Date().toISOString()
            }
        ],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };
    
    shipments.push(newShipment);
    
    res.json({
        success: true,
        message: 'Entrega criada com sucesso',
        shipment: newShipment
    });
});

// Atualizar status da entrega
router.patch('/:id/status', (req, res) => {
    const { status, location, description } = req.body;
    const shipment = shipments.find(s => s.id == req.params.id);
    
    if (!shipment) {
        return res.status(404).json({
            error: 'Entrega não encontrada',
            message: 'A entrega solicitada não existe'
        });
    }
    
    shipment.status = status;
    shipment.updatedAt = new Date().toISOString();
    
    // Adicionar evento
    const newEvent = {
        id: shipment.events.length + 1,
        status: status,
        description: description || `Status alterado para: ${status}`,
        location: location || 'Localização não especificada',
        timestamp: new Date().toISOString()
    };
    
    shipment.events.push(newEvent);
    
    // Se foi entregue, definir data de entrega
    if (status === 'delivered') {
        shipment.actualDelivery = new Date().toISOString();
    }
    
    res.json({
        success: true,
        message: 'Status da entrega atualizado com sucesso',
        shipment: shipment
    });
});

// Adicionar evento de rastreamento
router.post('/:id/events', (req, res) => {
    const { status, description, location } = req.body;
    const shipment = shipments.find(s => s.id == req.params.id);
    
    if (!shipment) {
        return res.status(404).json({
            error: 'Entrega não encontrada',
            message: 'A entrega solicitada não existe'
        });
    }
    
    const newEvent = {
        id: shipment.events.length + 1,
        status: status,
        description: description,
        location: location,
        timestamp: new Date().toISOString()
    };
    
    shipment.events.push(newEvent);
    shipment.status = status;
    shipment.updatedAt = new Date().toISOString();
    
    // Se foi entregue, definir data de entrega
    if (status === 'delivered') {
        shipment.actualDelivery = new Date().toISOString();
    }
    
    res.json({
        success: true,
        message: 'Evento de rastreamento adicionado com sucesso',
        event: newEvent,
        shipment: shipment
    });
});

// Confirmar entrega
router.post('/:id/confirm-delivery', (req, res) => {
    const shipment = shipments.find(s => s.id == req.params.id);
    
    if (!shipment) {
        return res.status(404).json({
            error: 'Entrega não encontrada',
            message: 'A entrega solicitada não existe'
        });
    }
    
    if (shipment.status === 'delivered') {
        return res.status(400).json({
            error: 'Entrega já confirmada',
            message: 'A entrega já foi confirmada anteriormente'
        });
    }
    
    shipment.status = 'delivered';
    shipment.actualDelivery = new Date().toISOString();
    shipment.updatedAt = new Date().toISOString();
    
    // Adicionar evento de entrega
    const deliveryEvent = {
        id: shipment.events.length + 1,
        status: 'delivered',
        description: 'Entrega confirmada pelo cliente',
        location: shipment.destination,
        timestamp: new Date().toISOString()
    };
    
    shipment.events.push(deliveryEvent);
    
    res.json({
        success: true,
        message: 'Entrega confirmada com sucesso',
        shipment: shipment
    });
});

// Estatísticas de entregas
router.get('/stats/overview', (req, res) => {
    const stats = {
        total: shipments.length,
        byStatus: {
            pending: shipments.filter(s => s.status === 'pending').length,
            in_transit: shipments.filter(s => s.status === 'in_transit').length,
            delivered: shipments.filter(s => s.status === 'delivered').length,
            failed: shipments.filter(s => s.status === 'failed').length
        },
        byCarrier: {
            'DHL Express': shipments.filter(s => s.carrier === 'DHL Express').length,
            'FedEx': shipments.filter(s => s.carrier === 'FedEx').length,
            'UPS': shipments.filter(s => s.carrier === 'UPS').length
        },
        averageDeliveryTime: shipments
            .filter(s => s.actualDelivery)
            .reduce((sum, s) => {
                const created = new Date(s.createdAt);
                const delivered = new Date(s.actualDelivery);
                return sum + (delivered - created) / (1000 * 60 * 60 * 24); // dias
            }, 0) / shipments.filter(s => s.actualDelivery).length || 0
    };
    
    res.json({
        success: true,
        stats: stats
    });
});

// Transportadoras disponíveis
router.get('/carriers/list', (req, res) => {
    const carriers = [...new Set(shipments.map(s => s.carrier))];
    
    res.json({
        success: true,
        carriers: carriers
    });
});

module.exports = router; 