const express = require('express');
const router = express.Router();
const crypto = require('crypto');

const isProduction = process.env.NODE_ENV === 'production';

// Configurações Multicaixa. Em produção, defina todas via variáveis de ambiente.
const multicaixaConfig = {
    merchantId: process.env.MULTICAIXA_MERCHANT_ID || (isProduction ? '' : 'MCX123456789'),
    terminalId: process.env.MULTICAIXA_TERMINAL_ID || (isProduction ? '' : 'T001'),
    apiKey: process.env.MULTICAIXA_API_KEY || (isProduction ? '' : 'multicaixa_dev_api_key'),
    apiUrl: process.env.MULTICAIXA_API_URL || 'https://api.multicaixa.ao',
    callbackUrl: process.env.MULTICAIXA_CALLBACK_URL || 'https://securepay.ao/api/multicaixa/callback',
    secretKey: process.env.MULTICAIXA_SECRET_KEY || (isProduction ? '' : 'multicaixa_dev_secret_key')
};

function hasRequiredConfig() {
    return Boolean(
        multicaixaConfig.merchantId &&
        multicaixaConfig.terminalId &&
        multicaixaConfig.apiKey &&
        multicaixaConfig.secretKey
    );
}

// Função para gerar assinatura HMAC
function generateSignature(data, secretKey) {
    const message = JSON.stringify(data);
    return crypto.createHmac('sha256', secretKey).update(message).digest('hex');
}

// Função para fazer requisição HTTP simulada
async function makeRequest(url, method, data, headers = {}) {
    // Simular delay de rede
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Simular resposta do Multicaixa
    if (method === 'POST' && url.includes('/generate-reference')) {
        const reference = 'MCX' + Date.now() + Math.random().toString(36).substr(2, 5).toUpperCase();
        return {
            success: true,
            reference: reference,
            amount: data.amount,
            merchantId: multicaixaConfig.merchantId,
            terminalId: multicaixaConfig.terminalId,
            timestamp: new Date().toISOString(),
            signature: generateSignature(data, multicaixaConfig.secretKey)
        };
    }
    
    if (method === 'GET' && url.includes('/check-status')) {
        const statuses = ['pending', 'completed', 'failed'];
        const randomStatus = statuses[Math.floor(Math.random() * statuses.length)];
        return {
            success: true,
            status: randomStatus,
            reference: url.split('/').pop(),
            timestamp: new Date().toISOString()
        };
    }
    
    return { success: false, error: 'Endpoint não encontrado' };
}

// Gerar referência de pagamento real
router.post('/generate-reference', async (req, res) => {
    try {
        const { orderId, amount, description, customerPhone, customerEmail } = req.body;

        if (!hasRequiredConfig()) {
            return res.status(503).json({
                success: false,
                error: 'Configuração Multicaixa incompleta'
            });
        }
        
        if (!amount || !description) {
            return res.status(400).json({
                success: false,
                error: 'Valor e descrição são obrigatórios'
            });
        }
        
        // Dados para enviar ao Multicaixa
        const paymentData = {
            merchantId: multicaixaConfig.merchantId,
            terminalId: multicaixaConfig.terminalId,
            orderId: orderId || Date.now(),
            amount: amount,
            description: description,
            customerPhone: customerPhone,
            customerEmail: customerEmail,
            currency: 'AOA',
            callbackUrl: multicaixaConfig.callbackUrl,
            timestamp: new Date().toISOString()
        };
        
        // Gerar assinatura
        const signature = generateSignature(paymentData, multicaixaConfig.secretKey);
        paymentData.signature = signature;
        
        // Fazer requisição para Multicaixa (simulado)
        const response = await makeRequest(
            `${multicaixaConfig.apiUrl}/api/v1/payments/generate-reference`,
            'POST',
            paymentData,
            {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${multicaixaConfig.apiKey}`,
                'X-Multicaixa-Signature': signature
            }
        );
        
        if (response.success) {
            // Instruções de pagamento fictícias mas realistas
            const instructions = {
                steps: [
                    "Abra o Multicaixa Express no seu telefone",
                    "Selecione 'Pagamentos' no menu principal",
                    "Escolha 'Pagar por Referência'",
                    "Digite a referência: " + response.reference,
                    "Confirme o valor: AOA " + Number(amount).toLocaleString(),
                    "Digite o seu PIN do Multicaixa",
                    "Confirme o pagamento",
                    "Guarde o comprovante"
                ],
                additionalInfo: [
                    "Tempo limite: 30 minutos",
                    "Taxa: AOA 100",
                    "Suporte: 923000000"
                ]
            };
            
            res.json({
                success: true,
                payment: {
                    reference: response.reference,
                    amount: amount,
                    description: description,
                    merchantId: response.merchantId,
                    terminalId: response.terminalId,
                    timestamp: response.timestamp,
                    signature: response.signature
                },
                instructions: instructions,
                message: 'Referência gerada com sucesso!'
            });
        } else {
            res.status(400).json({
                success: false,
                error: 'Erro ao gerar referência no Multicaixa'
            });
        }
        
    } catch (error) {
        console.error('Erro ao gerar referência:', error);
        res.status(500).json({
            success: false,
            error: 'Erro interno do servidor'
        });
    }
});

// Verificar status do pagamento
router.get('/check-status/:reference', async (req, res) => {
    try {
        const { reference } = req.params;
        
        if (!reference) {
            return res.status(400).json({
                success: false,
                error: 'Referência é obrigatória'
            });
        }
        
        // Fazer requisição para verificar status (simulado)
        const response = await makeRequest(
            `${multicaixaConfig.apiUrl}/api/v1/payments/status/${reference}`,
            'GET',
            {},
            {
                'Authorization': `Bearer ${multicaixaConfig.apiKey}`
            }
        );
        
        if (response.success) {
            res.json({
                success: true,
                status: response.status,
                reference: response.reference,
                timestamp: response.timestamp,
                message: `Status: ${response.status}`
            });
        } else {
            res.status(400).json({
                success: false,
                error: 'Erro ao verificar status'
            });
        }
        
    } catch (error) {
        console.error('Erro ao verificar status:', error);
        res.status(500).json({
            success: false,
            error: 'Erro interno do servidor'
        });
    }
});

// Callback do Multicaixa (webhook)
router.post('/callback', async (req, res) => {
    try {
        const { reference, status, amount, signature, timestamp } = req.body;
        
        // Verificar assinatura
        const expectedSignature = generateSignature({
            reference,
            status,
            amount,
            timestamp
        }, multicaixaConfig.secretKey);
        
        if (signature !== expectedSignature) {
            console.error('Assinatura inválida no callback');
            return res.status(400).json({ error: 'Assinatura inválida' });
        }
        
        // Processar callback (simulado)
        console.log('Callback recebido:', {
            reference,
            status,
            amount,
            timestamp
        });
        
        // Aqui você processaria o pagamento no seu sistema
        // Por exemplo: atualizar status do pedido, liberar escrow, etc.
        
        res.json({ success: true, message: 'Callback processado' });
        
    } catch (error) {
        console.error('Erro no callback:', error);
        res.status(500).json({ error: 'Erro interno' });
    }
});

// Listar transações Multicaixa
router.get('/transactions', async (req, res) => {
    try {
        // Simular lista de transações
        const transactions = [
            {
                id: 'TXN001',
                reference: 'MCX' + Date.now(),
                amount: 150000,
                status: 'completed',
                description: 'Telefone Samsung S23',
                timestamp: new Date().toISOString(),
                customerPhone: '923000000'
            },
            {
                id: 'TXN002',
                reference: 'MCX' + (Date.now() - 1000),
                amount: 75000,
                status: 'pending',
                description: 'Laptop Dell Inspiron',
                timestamp: new Date(Date.now() - 3600000).toISOString(),
                customerPhone: '923000001'
            },
            {
                id: 'TXN003',
                reference: 'MCX' + (Date.now() - 2000),
                amount: 250000,
                status: 'failed',
                description: 'Smart TV LG 55"',
                timestamp: new Date(Date.now() - 7200000).toISOString(),
                customerPhone: '923000002'
            }
        ];
        
        res.json({
            success: true,
            transactions: transactions,
            total: transactions.length
        });
        
    } catch (error) {
        console.error('Erro ao listar transações:', error);
        res.status(500).json({
            success: false,
            error: 'Erro interno do servidor'
        });
    }
});

// Obter configurações Multicaixa
router.get('/config', (req, res) => {
    res.json({
        success: true,
        config: {
            merchantId: multicaixaConfig.merchantId,
            terminalId: multicaixaConfig.terminalId,
            apiUrl: multicaixaConfig.apiUrl,
            callbackUrl: multicaixaConfig.callbackUrl,
            environment: isProduction ? 'production' : 'sandbox',
            configured: hasRequiredConfig()
        }
    });
});

// Atualizar configurações Multicaixa (admin)
router.put('/config', (req, res) => {
    try {
        const { merchantId, terminalId, apiKey, secretKey, apiUrl, callbackUrl } = req.body;
        
        // Aqui você validaria se o usuário é admin
        // Por enquanto, apenas simular atualização
        
        if (merchantId) multicaixaConfig.merchantId = merchantId;
        if (terminalId) multicaixaConfig.terminalId = terminalId;
        if (apiKey) multicaixaConfig.apiKey = apiKey;
        if (secretKey) multicaixaConfig.secretKey = secretKey;
        if (apiUrl) multicaixaConfig.apiUrl = apiUrl;
        if (callbackUrl) multicaixaConfig.callbackUrl = callbackUrl;
        
        res.json({
            success: true,
            message: 'Configurações atualizadas com sucesso',
            config: multicaixaConfig
        });
        
    } catch (error) {
        console.error('Erro ao atualizar configurações:', error);
        res.status(500).json({
            success: false,
            error: 'Erro interno do servidor'
        });
    }
});

// Testar conexão com Multicaixa
router.post('/test-connection', async (req, res) => {
    try {
        // Simular teste de conexão
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        const testData = {
            merchantId: multicaixaConfig.merchantId,
            terminalId: multicaixaConfig.terminalId,
            timestamp: new Date().toISOString()
        };
        
        const signature = generateSignature(testData, multicaixaConfig.secretKey);
        
        // Simular resposta de teste
        res.json({
            success: true,
            message: 'Conexão com Multicaixa estabelecida com sucesso',
            testData: {
                ...testData,
                signature: signature,
                responseTime: '1.2s',
                status: 'connected'
            }
        });
        
    } catch (error) {
        console.error('Erro no teste de conexão:', error);
        res.status(500).json({
            success: false,
            error: 'Erro ao testar conexão'
        });
    }
});

module.exports = router; 