const https = require('https');
const http = require('http');

const BASE_URL = 'http://localhost:3001';

function makeRequest(url, options = {}) {
    return new Promise((resolve, reject) => {
        const urlObj = new URL(url);
        const isHttps = urlObj.protocol === 'https:';
        const client = isHttps ? https : http;
        
        const requestOptions = {
            hostname: urlObj.hostname,
            port: urlObj.port || (isHttps ? 443 : 80),
            path: urlObj.pathname + urlObj.search,
            method: options.method || 'GET',
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            }
        };
        
        const req = client.request(requestOptions, (res) => {
            let data = '';
            
            res.on('data', (chunk) => {
                data += chunk;
            });
            
            res.on('end', () => {
                try {
                    const jsonData = JSON.parse(data);
                    resolve({
                        status: res.statusCode,
                        data: jsonData
                    });
                } catch (error) {
                    resolve({
                        status: res.statusCode,
                        data: data
                    });
                }
            });
        });
        
        req.on('error', (error) => {
            reject(error);
        });
        
        if (options.body) {
            req.write(JSON.stringify(options.body));
        }
        
        req.end();
    });
}

async function testMulticaixaIntegration() {
    console.log('🧪 Testando integração Multicaixa fictícia...\n');
    
    try {
        // Teste 1: Gerar referência de pagamento
        console.log('1️⃣ Testando geração de referência...');
        const paymentData = {
            orderId: Date.now(),
            amount: 150000,
            description: 'Telefone Samsung S23',
            customerPhone: '923000000',
            customerEmail: 'teste@email.com'
        };
        
        const response = await makeRequest(`${BASE_URL}/api/multicaixa/generate-reference`, {
            method: 'POST',
            body: paymentData
        });
        
        if (response.status === 200 && response.data.success) {
            const result = response.data;
            console.log('✅ Referência gerada com sucesso!');
            console.log(`📋 Referência: ${result.payment.reference}`);
            console.log(`💰 Valor: AOA ${result.payment.amount}`);
            console.log(`📝 Descrição: ${result.payment.description}`);
            console.log(`🏪 Merchant ID: ${result.payment.merchantId}`);
            console.log(`🖥️ Terminal ID: ${result.payment.terminalId}`);
            console.log(`⏰ Timestamp: ${result.payment.timestamp}`);
            console.log(`🔐 Assinatura: ${result.payment.signature.substring(0, 20)}...`);
            
            console.log('\n📋 Instruções de pagamento:');
            result.instructions.steps.forEach((step, index) => {
                console.log(`   ${index + 1}. ${step}`);
            });
            
            // Teste 2: Verificar status do pagamento
            console.log('\n2️⃣ Testando verificação de status...');
            const statusResponse = await makeRequest(`${BASE_URL}/api/multicaixa/check-status/${result.payment.reference}`);
            
            if (statusResponse.status === 200 && statusResponse.data.success) {
                console.log('✅ Status verificado com sucesso!');
                console.log(`📊 Status: ${statusResponse.data.status}`);
                console.log(`🔍 Referência: ${statusResponse.data.reference}`);
            } else {
                console.log('❌ Erro ao verificar status');
            }
            
            // Teste 3: Listar transações
            console.log('\n3️⃣ Testando listagem de transações...');
            const transactionsResponse = await makeRequest(`${BASE_URL}/api/multicaixa/transactions`);
            
            if (transactionsResponse.status === 200 && transactionsResponse.data.success) {
                console.log('✅ Transações listadas com sucesso!');
                console.log(`📊 Total de transações: ${transactionsResponse.data.total}`);
                transactionsResponse.data.transactions.forEach(txn => {
                    console.log(`   - ${txn.id}: ${txn.description} (${txn.status}) - AOA ${txn.amount}`);
                });
            } else {
                console.log('❌ Erro ao listar transações');
            }
            
            // Teste 4: Obter configurações
            console.log('\n4️⃣ Testando obtenção de configurações...');
            const configResponse = await makeRequest(`${BASE_URL}/api/multicaixa/config`);
            
            if (configResponse.status === 200 && configResponse.data.success) {
                console.log('✅ Configurações obtidas com sucesso!');
                console.log(`🏪 Merchant ID: ${configResponse.data.config.merchantId}`);
                console.log(`🖥️ Terminal ID: ${configResponse.data.config.terminalId}`);
                console.log(`🌐 API URL: ${configResponse.data.config.apiUrl}`);
                console.log(`🔄 Callback URL: ${configResponse.data.config.callbackUrl}`);
                console.log(`🔧 Ambiente: ${configResponse.data.config.environment}`);
            } else {
                console.log('❌ Erro ao obter configurações');
            }
            
            // Teste 5: Testar conexão
            console.log('\n5️⃣ Testando conexão com Multicaixa...');
            const connectionResponse = await makeRequest(`${BASE_URL}/api/multicaixa/test-connection`, {
                method: 'POST'
            });
            
            if (connectionResponse.status === 200 && connectionResponse.data.success) {
                console.log('✅ Conexão testada com sucesso!');
                console.log(`⏱️ Tempo de resposta: ${connectionResponse.data.testData.responseTime}`);
                console.log(`🔗 Status: ${connectionResponse.data.testData.status}`);
            } else {
                console.log('❌ Erro ao testar conexão');
            }
            
        } else {
            console.log('❌ Erro ao gerar referência:', response.data.error || 'Erro desconhecido');
        }
        
    } catch (error) {
        console.error('❌ Erro no teste:', error.message);
    }
    
    console.log('\n🎉 Teste concluído!');
}

// Executar teste se o arquivo for chamado diretamente
if (require.main === module) {
    testMulticaixaIntegration();
}

module.exports = { testMulticaixaIntegration }; 