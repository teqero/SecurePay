const express = require('express');
const router = express.Router();

// Dados simulados de tracking
let trackingData = {
    'TXN001': {
        id: 'TXN001',
        product: 'Telefone Samsung S23',
        value: 'AOA 150.000,00',
        driver: 'Carlos Mendes',
        phone: '923000001',
        fee: 'AOA 5.000,00',
        status: 'completed',
        statusText: 'Concluído',
        progress: 100,
        steps: [
            { title: 'Pedido Confirmado', time: 'Hoje, 14:30', completed: true },
            { title: 'Pagamento Processado', time: 'Hoje, 14:35', completed: true },
            { title: 'Em Rota para Entrega', time: 'Hoje, 15:00', completed: true },
            { title: 'Entregue', time: 'Hoje, 15:30', completed: true }
        ],
        location: { lat: -8.8383, lng: 13.2344 },
        estimatedTime: 'Concluído'
    },
    'TXN002': {
        id: 'TXN002',
        product: 'Laptop Dell Inspiron',
        value: 'AOA 75.000,00',
        driver: 'Carlos Mendes',
        phone: '923000001',
        fee: 'AOA 5.000,00',
        status: 'active',
        statusText: 'Em Andamento',
        progress: 75,
        steps: [
            { title: 'Pedido Confirmado', time: 'Hoje, 12:15', completed: true },
            { title: 'Pagamento Processado', time: 'Hoje, 12:20', completed: true },
            { title: 'Em Rota para Entrega', time: 'Hoje, 13:00', completed: true },
            { title: 'Entregue', time: 'Pendente', completed: false }
        ],
        location: { lat: -8.8383, lng: 13.2344 },
        estimatedTime: '2-3 horas'
    },
    'TXN004': {
        id: 'TXN004',
        product: 'iPhone 15 Pro',
        value: 'AOA 200.000,00',
        driver: 'António Silva',
        phone: '923000002',
        fee: 'AOA 7.500,00',
        status: 'pending',
        statusText: 'Pendente',
        progress: 25,
        steps: [
            { title: 'Pedido Confirmado', time: 'Hoje, 14:30', completed: true },
            { title: 'Pagamento Processado', time: 'Pendente', completed: false },
            { title: 'Em Rota para Entrega', time: 'Pendente', completed: false },
            { title: 'Entregue', time: 'Pendente', completed: false }
        ],
        location: { lat: -8.8383, lng: 13.2344 },
        estimatedTime: '1-2 horas'
    }
};

// GET - Obter dados de tracking de uma entrega específica
router.get('/:deliveryId', (req, res) => {
    const { deliveryId } = req.params;
    
    if (!trackingData[deliveryId]) {
        return res.status(404).json({
            success: false,
            error: 'Entrega não encontrada'
        });
    }
    
    res.json({
        success: true,
        data: trackingData[deliveryId]
    });
});

// GET - Listar todas as entregas do usuário
router.get('/', (req, res) => {
    const deliveries = Object.values(trackingData).map(delivery => ({
        id: delivery.id,
        product: delivery.product,
        value: delivery.value,
        driver: delivery.driver,
        fee: delivery.fee,
        status: delivery.status,
        statusText: delivery.statusText,
        progress: delivery.progress,
        estimatedTime: delivery.estimatedTime
    }));
    
    res.json({
        success: true,
        data: deliveries
    });
});

// POST - Atualizar status de uma entrega
router.post('/:deliveryId/update', (req, res) => {
    const { deliveryId } = req.params;
    const { status, step, location } = req.body;
    
    if (!trackingData[deliveryId]) {
        return res.status(404).json({
            success: false,
            error: 'Entrega não encontrada'
        });
    }
    
    const delivery = trackingData[deliveryId];
    
    // Atualizar status
    if (status) {
        delivery.status = status;
        delivery.statusText = getStatusText(status);
        delivery.progress = getProgressByStatus(status);
    }
    
    // Atualizar passo específico
    if (step !== undefined && delivery.steps[step]) {
        delivery.steps[step].completed = true;
        delivery.steps[step].time = new Date().toLocaleString('pt-BR');
    }
    
    // Atualizar localização
    if (location) {
        delivery.location = location;
    }
    
    res.json({
        success: true,
        data: delivery,
        message: 'Status atualizado com sucesso'
    });
});

// POST - Simular atualização de localização
router.post('/:deliveryId/location', (req, res) => {
    const { deliveryId } = req.params;
    const { lat, lng } = req.body;
    
    if (!trackingData[deliveryId]) {
        return res.status(404).json({
            success: false,
            error: 'Entrega não encontrada'
        });
    }
    
    trackingData[deliveryId].location = { lat, lng };
    
    res.json({
        success: true,
        data: { location: { lat, lng } },
        message: 'Localização atualizada'
    });
});

// POST - Notificar entregador
router.post('/:deliveryId/notify', (req, res) => {
    const { deliveryId } = req.params;
    const { message, type } = req.body;
    
    if (!trackingData[deliveryId]) {
        return res.status(404).json({
            success: false,
            error: 'Entrega não encontrada'
        });
    }
    
    // Simular notificação para o entregador
    const notification = {
        deliveryId,
        message: message || 'Nova notificação',
        type: type || 'info',
        timestamp: new Date().toISOString()
    };
    
    res.json({
        success: true,
        data: notification,
        message: 'Notificação enviada para o entregador'
    });
});

// Funções auxiliares
function getStatusText(status) {
    const statusMap = {
        'pending': 'Pendente',
        'active': 'Em Andamento',
        'completed': 'Concluído',
        'failed': 'Falhado'
    };
    return statusMap[status] || 'Pendente';
}

function getProgressByStatus(status) {
    const progressMap = {
        'pending': 25,
        'active': 75,
        'completed': 100,
        'failed': 0
    };
    return progressMap[status] || 25;
}

module.exports = router; 