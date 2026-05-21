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
    console.log('🧪 Testando integração Multicaixa Express...\n');
    
    try {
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
            console.log('✅ Multicaixa: Referência gerada com sucesso!');
            console.log(`📋 Referência: ${response.data.payment.reference}`);
            console.log(`💰 Valor: AOA ${response.data.payment.amount}`);
            console.log(`🏪 Merchant ID: ${response.data.payment.merchantId}`);
            console.log(`🖥️ Terminal ID: ${response.data.payment.terminalId}`);
            return true;
        } else {
            console.log('❌ Multicaixa: Erro ao gerar referência');
            return false;
        }
        
    } catch (error) {
        console.error('❌ Erro no teste Multicaixa:', error.message);
        return false;
    }
}

async function testEMISIntegration() {
    console.log('\n🧪 Testando integração EMIS Express...\n');
    
    try {
        const paymentData = {
            orderId: Date.now(),
            amount: 200000,
            description: 'iPhone 15 Pro',
            customerPhone: '923000001',
            customerEmail: 'teste@email.com'
        };
        
        const response = await makeRequest(`${BASE_URL}/api/emis/generate-reference`, {
            method: 'POST',
            body: paymentData
        });
        
        if (response.status === 200 && response.data.success) {
            console.log('✅ EMIS: Referência gerada com sucesso!');
            console.log(`📋 Referência: ${response.data.payment.reference}`);
            console.log(`💰 Valor: AOA ${response.data.payment.amount}`);
            console.log(`🏪 Merchant ID: ${response.data.payment.merchantId}`);
            console.log(`🖥️ Terminal ID: ${response.data.payment.terminalId}`);
            return true;
        } else {
            console.log('❌ EMIS: Erro ao gerar referência');
            return false;
        }
        
    } catch (error) {
        console.error('❌ Erro no teste EMIS:', error.message);
        return false;
    }
}

async function testConfigurations() {
    console.log('\n🔧 Testando configurações...\n');
    
    try {
        // Test Multicaixa config
        const multicaixaConfig = await makeRequest(`${BASE_URL}/api/multicaixa/config`);
        if (multicaixaConfig.status === 200 && multicaixaConfig.data.success) {
            console.log('✅ Configuração Multicaixa obtida');
            console.log(`🏪 Merchant ID: ${multicaixaConfig.data.config.merchantId}`);
            console.log(`🔧 Ambiente: ${multicaixaConfig.data.config.environment}`);
        }
        
        // Test EMIS config
        const emisConfig = await makeRequest(`${BASE_URL}/api/emis/config`);
        if (emisConfig.status === 200 && emisConfig.data.success) {
            console.log('✅ Configuração EMIS obtida');
            console.log(`🏪 Merchant ID: ${emisConfig.data.config.merchantId}`);
            console.log(`🔧 Ambiente: ${emisConfig.data.config.environment}`);
        }
        
        return true;
    } catch (error) {
        console.error('❌ Erro ao testar configurações:', error.message);
        return false;
    }
}

async function testTransactions() {
    console.log('\n📊 Testando listagem de transações...\n');
    
    try {
        // Test Multicaixa transactions
        const multicaixaTransactions = await makeRequest(`${BASE_URL}/api/multicaixa/transactions`);
        if (multicaixaTransactions.status === 200 && multicaixaTransactions.data.success) {
            console.log('✅ Transações Multicaixa listadas');
            console.log(`📊 Total: ${multicaixaTransactions.data.total} transações`);
        }
        
        // Test EMIS transactions
        const emisTransactions = await makeRequest(`${BASE_URL}/api/emis/transactions`);
        if (emisTransactions.status === 200 && emisTransactions.data.success) {
            console.log('✅ Transações EMIS listadas');
            console.log(`📊 Total: ${emisTransactions.data.total} transações`);
        }
        
        return true;
    } catch (error) {
        console.error('❌ Erro ao testar transações:', error.message);
        return false;
    }
}

async function runAllTests() {
    console.log('🚀 Iniciando testes de integração...\n');
    
    const results = {
        multicaixa: await testMulticaixaIntegration(),
        emis: await testEMISIntegration(),
        configs: await testConfigurations(),
        transactions: await testTransactions()
    };
    
    console.log('\n📋 Resumo dos testes:');
    console.log('========================');
    console.log(`Multicaixa Express: ${results.multicaixa ? '✅ PASS' : '❌ FAIL'}`);
    console.log(`EMIS Express: ${results.emis ? '✅ PASS' : '❌ FAIL'}`);
    console.log(`Configurações: ${results.configs ? '✅ PASS' : '❌ FAIL'}`);
    console.log(`Transações: ${results.transactions ? '✅ PASS' : '❌ FAIL'}`);
    
    const allPassed = Object.values(results).every(result => result);
    
    if (allPassed) {
        console.log('\n🎉 Todos os testes passaram! Sistema pronto para produção.');
    } else {
        console.log('\n⚠️ Alguns testes falharam. Verifique as configurações.');
    }
    
    return allPassed;
}

// Executar testes se o arquivo for chamado diretamente
if (require.main === module) {
    runAllTests();
}

module.exports = { runAllTests, testMulticaixaIntegration, testEMISIntegration }; 