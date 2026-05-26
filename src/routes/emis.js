const express = require('express');
const router = express.Router();
const crypto = require('crypto');

const isProduction = process.env.NODE_ENV === 'production';

// Configurações EMIS. Em produção, defina todas via variáveis de ambiente.
const emisConfig = {
    merchantId: process.env.EMIS_MERCHANT_ID || (isProduction ? '' : 'EMIS987654321'),
    terminalId: process.env.EMIS_TERMINAL_ID || (isProduction ? '' : 'E001'),
    apiKey: process.env.EMIS_API_KEY || (isProduction ? '' : 'emis_dev_api_key'),
    apiUrl: process.env.EMIS_API_URL || 'https://api.emis.ao',
    callbackUrl: process.env.EMIS_CALLBACK_URL || 'https://securepay.ao/api/emis/callback',
    secretKey: process.env.EMIS_SECRET_KEY || (isProduction ? '' : 'emis_dev_secret_key')
};

function hasRequiredConfig() {
    return Boolean(
        emisConfig.merchantId &&
        emisConfig.terminalId &&
        emisConfig.apiKey &&
        emisConfig.secretKey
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
    await new Promise(resolve => setTimeout(resolve, 1200));
    
    // Simular resposta do EMIS
    if (method === 'POST' && url.includes('/generate-reference')) {
        const reference = 'EMIS' + Date.now() + Math.random().toString(36).substr(2, 5).toUpperCase();
        return {
            success: true,
            reference: reference,
            amount: data.amount,
            merchantId: emisConfig.merchantId,
            terminalId: emisConfig.terminalId,
            timestamp: new Date().toISOString(),
            signature: generateSignature(data, emisConfig.secretKey)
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

// Gerar referência de pagamento EMIS
router.post('/generate-reference', async (req, res) => {
    try {
        const { orderId, amount, description, customerPhone, customerEmail } = req.body;

        if (!hasRequiredConfig()) {
            return res.status(503).json({
                success: false,
                error: 'Configuração EMIS incompleta'
            });
        }
        
        if (!amount || !description) {
            return res.status(400).json({
                success: false,
                error: 'Valor e descrição são obrigatórios'
            });
        }
        
        // Dados para enviar ao EMIS
        const paymentData = {
            merchantId: emisConfig.merchantId,
            terminalId: emisConfig.terminalId,
            orderId: orderId || Date.now(),
            amount: amount,
            description: description,
            customerPhone: customerPhone,
            customerEmail: customerEmail,
            currency: 'AOA',
            callbackUrl: emisConfig.callbackUrl,
            timestamp: new Date().toISOString()
        };
        
        // Gerar assinatura
        const signature = generateSignature(paymentData, emisConfig.secretKey);
        paymentData.signature = signature;
        
        // Fazer requisição para EMIS (simulado)
        const response = await makeRequest(
            `${emisConfig.apiUrl}/api/v1/payments/generate-reference`,
            'POST',
            paymentData,
            {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${emisConfig.apiKey}`,
                'X-EMIS-Signature': signature
            }
        );
        
        if (response.success) {
            // Instruções de pagamento EMIS
            const instructions = {
                steps: [
                    "Abra o EMIS Express no seu telefone",
                    "Selecione 'Pagamentos' no menu principal",
                    "Escolha 'Pagar por Referência'",
                    "Digite a referência: " + response.reference,
                    "Confirme o valor: AOA " + Number(amount).toLocaleString(),
                    "Digite o seu PIN do EMIS",
                    "Confirme o pagamento",
                    "Guarde o comprovante"
                ],
                additionalInfo: [
                    "Tempo limite: 45 minutos",
                    "Taxa: AOA 150",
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
                message: 'Referência EMIS gerada com sucesso!'
            });
        } else {
            res.status(400).json({
                success: false,
                error: 'Erro ao gerar referência no EMIS'
            });
        }
        
    } catch (error) {
        console.error('Erro ao gerar referência EMIS:', error);
        res.status(500).json({
            success: false,
            error: 'Erro interno do servidor'
        });
    }
});

// Verificar status do pagamento EMIS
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
            `${emisConfig.apiUrl}/api/v1/payments/status/${reference}`,
            'GET',
            {},
            {
                'Authorization': `Bearer ${emisConfig.apiKey}`
            }
        );
        
        if (response.success) {
            res.json({
                success: true,
                status: response.status,
                reference: response.reference,
                timestamp: response.timestamp,
                message: `Status EMIS: ${response.status}`
            });
        } else {
            res.status(400).json({
                success: false,
                error: 'Erro ao verificar status EMIS'
            });
        }
        
    } catch (error) {
        console.error('Erro ao verificar status EMIS:', error);
        res.status(500).json({
            success: false,
            error: 'Erro interno do servidor'
        });
    }
});

// Callback do EMIS (webhook)
router.post('/callback', async (req, res) => {
    try {
        const { reference, status, amount, signature, timestamp } = req.body;
        
        // Verificar assinatura
        const expectedSignature = generateSignature({
            reference,
            status,
            amount,
            timestamp
        }, emisConfig.secretKey);
        
        if (signature !== expectedSignature) {
            console.error('Assinatura inválida no callback EMIS');
            return res.status(400).json({ error: 'Assinatura inválida' });
        }
        
        // Processar callback (simulado)
        console.log('Callback EMIS recebido:', {
            reference,
            status,
            amount,
            timestamp
        });
        
        // Aqui você processaria o pagamento no seu sistema
        // Por exemplo: atualizar status do pedido, liberar escrow, etc.
        
        res.json({ success: true, message: 'Callback EMIS processado' });
        
    } catch (error) {
        console.error('Erro no callback EMIS:', error);
        res.status(500).json({ error: 'Erro interno' });
    }
});

// Listar transações EMIS
router.get('/transactions', async (req, res) => {
    try {
        // Simular lista de transações EMIS
        const transactions = [
            {
                id: 'EMIS001',
                reference: 'EMIS' + Date.now(),
                amount: 200000,
                status: 'completed',
                description: 'iPhone 15 Pro',
                timestamp: new Date().toISOString(),
                customerPhone: '923000000'
            },
            {
                id: 'EMIS002',
                reference: 'EMIS' + (Date.now() - 1000),
                amount: 85000,
                status: 'pending',
                description: 'MacBook Air M2',
                timestamp: new Date(Date.now() - 3600000).toISOString(),
                customerPhone: '923000001'
            },
            {
                id: 'EMIS003',
                reference: 'EMIS' + (Date.now() - 2000),
                amount: 300000,
                status: 'failed',
                description: 'Smart TV Samsung 65"',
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
        console.error('Erro ao listar transações EMIS:', error);
        res.status(500).json({
            success: false,
            error: 'Erro interno do servidor'
        });
    }
});

// Obter configurações EMIS
router.get('/config', (req, res) => {
    res.json({
        success: true,
        config: {
            merchantId: emisConfig.merchantId,
            terminalId: emisConfig.terminalId,
            apiUrl: emisConfig.apiUrl,
            callbackUrl: emisConfig.callbackUrl,
            environment: isProduction ? 'production' : 'sandbox',
            configured: hasRequiredConfig()
        }
    });
});

// Atualizar configurações EMIS (admin)
router.put('/config', (req, res) => {
    try {
        const { merchantId, terminalId, apiKey, secretKey, apiUrl, callbackUrl } = req.body;
        
        // Aqui você validaria se o usuário é admin
        // Por enquanto, apenas simular atualização
        
        if (merchantId) emisConfig.merchantId = merchantId;
        if (terminalId) emisConfig.terminalId = terminalId;
        if (apiKey) emisConfig.apiKey = apiKey;
        if (secretKey) emisConfig.secretKey = secretKey;
        if (apiUrl) emisConfig.apiUrl = apiUrl;
        if (callbackUrl) emisConfig.callbackUrl = callbackUrl;
        
        res.json({
            success: true,
            message: 'Configurações EMIS atualizadas com sucesso',
            config: emisConfig
        });
        
    } catch (error) {
        console.error('Erro ao atualizar configurações EMIS:', error);
        res.status(500).json({
            success: false,
            error: 'Erro interno do servidor'
        });
    }
});

// Testar conexão com EMIS
router.post('/test-connection', async (req, res) => {
    try {
        // Simular teste de conexão
        await new Promise(resolve => setTimeout(resolve, 2500));
        
        const testData = {
            merchantId: emisConfig.merchantId,
            terminalId: emisConfig.terminalId,
            timestamp: new Date().toISOString()
        };
        
        const signature = generateSignature(testData, emisConfig.secretKey);
        
        // Simular resposta de teste
        res.json({
            success: true,
            message: 'Conexão com EMIS estabelecida com sucesso',
            testData: {
                ...testData,
                signature: signature,
                responseTime: '1.8s',
                status: 'connected'
            }
        });
        
    } catch (error) {
        console.error('Erro no teste de conexão EMIS:', error);
        res.status(500).json({
            success: false,
            error: 'Erro ao testar conexão EMIS'
        });
    }
});

module.exports = router; 