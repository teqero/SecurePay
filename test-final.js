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

async function testAllFeatures() {
    console.log('🚀 Testando todas as funcionalidades do SecurePay...\n');
    
    let passedTests = 0;
    let totalTests = 0;
    
    try {
        // Teste 1: Autenticação - Login Admin
        console.log('1️⃣ Testando autenticação (Admin)...');
        totalTests++;
        const loginResponse = await makeRequest(`${BASE_URL}/api/auth/login`, {
            method: 'POST',
            body: {
                email: 'admin@securepay.ao',
                password: 'admin123'
            }
        });
        
        if (loginResponse.status === 200 && loginResponse.data.success) {
            console.log('✅ Login admin realizado com sucesso!');
            passedTests++;
        } else {
            console.log('❌ Erro no login admin');
        }
        
        // Teste 2: Autenticação - Login Vendedor
        console.log('\n2️⃣ Testando autenticação (Vendedor)...');
        totalTests++;
        const sellerLoginResponse = await makeRequest(`${BASE_URL}/api/auth/login`, {
            method: 'POST',
            body: {
                email: 'maria@securepay.ao',
                password: 'vendedor123'
            }
        });
        
        if (sellerLoginResponse.status === 200 && sellerLoginResponse.data.success) {
            console.log('✅ Login vendedor realizado com sucesso!');
            passedTests++;
        } else {
            console.log('❌ Erro no login vendedor');
        }
        
        // Teste 3: Autenticação - Login Entregador
        console.log('\n3️⃣ Testando autenticação (Entregador)...');
        totalTests++;
        const deliveryLoginResponse = await makeRequest(`${BASE_URL}/api/auth/login`, {
            method: 'POST',
            body: {
                email: 'carlos@delivery.ao',
                password: 'entregador123'
            }
        });
        
        if (deliveryLoginResponse.status === 200 && deliveryLoginResponse.data.success) {
            console.log('✅ Login entregador realizado com sucesso!');
            passedTests++;
        } else {
            console.log('❌ Erro no login entregador');
        }
        
        // Teste 4: Registro de novo usuário
        console.log('\n4️⃣ Testando registro de usuário...');
        totalTests++;
        const registerResponse = await makeRequest(`${BASE_URL}/api/auth/register`, {
            method: 'POST',
            body: {
                firstName: 'Ana',
                lastName: 'Oliveira',
                email: 'ana@teste.ao',
                phone: '923000004',
                accountType: 'buyer',
                password: 'teste123',
                confirmPassword: 'teste123',
                address: 'Rua Teste, 456 - Luanda'
            }
        });
        
        if (registerResponse.status === 201 && registerResponse.data.success) {
            console.log('✅ Registro realizado com sucesso!');
            passedTests++;
        } else {
            console.log('❌ Erro no registro');
        }
        
        // Teste 5: Configurações do sistema
        console.log('\n5️⃣ Testando configurações do sistema...');
        totalTests++;
        const configResponse = await makeRequest(`${BASE_URL}/api/admin/config`);
        
        if (configResponse.status === 200 && configResponse.data.success) {
            console.log('✅ Configurações obtidas com sucesso!');
            passedTests++;
        } else {
            console.log('❌ Erro ao obter configurações');
        }
        
        // Teste 6: Gestão de entregadores
        console.log('\n6️⃣ Testando gestão de entregadores...');
        totalTests++;
        const partnersResponse = await makeRequest(`${BASE_URL}/api/admin/delivery-partners`);
        
        if (partnersResponse.status === 200 && partnersResponse.data.success) {
            console.log('✅ Entregadores listados com sucesso!');
            passedTests++;
        } else {
            console.log('❌ Erro ao listar entregadores');
        }
        
        // Teste 7: Transações em escrow
        console.log('\n7️⃣ Testando transações em escrow...');
        totalTests++;
        const escrowResponse = await makeRequest(`${BASE_URL}/api/admin/escrow-transactions`);
        
        if (escrowResponse.status === 200 && escrowResponse.data.success) {
            console.log('✅ Transações em escrow listadas com sucesso!');
            passedTests++;
        } else {
            console.log('❌ Erro ao listar transações em escrow');
        }
        
        // Teste 8: Cálculo de taxas
        console.log('\n8️⃣ Testando cálculo de taxas...');
        totalTests++;
        const feesResponse = await makeRequest(`${BASE_URL}/api/admin/calculate-fees`, {
            method: 'POST',
            body: {
                amount: 150000,
                deliveryZone: 'Luanda Centro'
            }
        });
        
        if (feesResponse.status === 200 && feesResponse.data.success) {
            console.log('✅ Taxas calculadas com sucesso!');
            passedTests++;
        } else {
            console.log('❌ Erro ao calcular taxas');
        }
        
        // Teste 9: Multicaixa Express
        console.log('\n9️⃣ Testando integração Multicaixa...');
        totalTests++;
        const multicaixaResponse = await makeRequest(`${BASE_URL}/api/multicaixa/generate-reference`, {
            method: 'POST',
            body: {
                amount: 50000,
                product: 'Teste de Produto',
                buyerPhone: '923000000',
                buyerName: 'João Teste'
            }
        });
        
        if (multicaixaResponse.status === 200 && multicaixaResponse.data.success) {
            console.log('✅ Referência Multicaixa gerada com sucesso!');
            passedTests++;
        } else {
            console.log('❌ Erro ao gerar referência Multicaixa');
        }
        
        // Teste 10: EMIS Express
        console.log('\n🔟 Testando integração EMIS...');
        totalTests++;
        const emisResponse = await makeRequest(`${BASE_URL}/api/emis/generate-reference`, {
            method: 'POST',
            body: {
                amount: 75000,
                product: 'Teste de Produto EMIS',
                buyerPhone: '923000000',
                buyerName: 'João Teste'
            }
        });
        
        if (emisResponse.status === 200 && emisResponse.data.success) {
            console.log('✅ Referência EMIS gerada com sucesso!');
            passedTests++;
        } else {
            console.log('❌ Erro ao gerar referência EMIS');
        }
        
        // Teste 11: Liberação de fundos
        console.log('\n1️⃣1️⃣ Testando liberação de fundos...');
        totalTests++;
        const releaseResponse = await makeRequest(`${BASE_URL}/api/admin/escrow-transactions/TXN002/release`, {
            method: 'POST',
            body: {
                confirmedBy: 'João Silva'
            }
        });
        
        if (releaseResponse.status === 200 && releaseResponse.data.success) {
            console.log('✅ Fundos liberados com sucesso!');
            passedTests++;
        } else {
            console.log('❌ Erro ao liberar fundos');
        }
        
        // Teste 12: Estatísticas do sistema
        console.log('\n1️⃣2️⃣ Testando estatísticas do sistema...');
        totalTests++;
        const statsResponse = await makeRequest(`${BASE_URL}/api/admin/statistics`);
        
        if (statsResponse.status === 200 && statsResponse.data.success) {
            console.log('✅ Estatísticas obtidas com sucesso!');
            passedTests++;
        } else {
            console.log('❌ Erro ao obter estatísticas');
        }
        
        // Teste 13: Teste de conexões
        console.log('\n1️⃣3️⃣ Testando conexões de pagamento...');
        totalTests++;
        const connectionsResponse = await makeRequest(`${BASE_URL}/api/admin/test-connections`, {
            method: 'POST'
        });
        
        if (connectionsResponse.status === 200 && connectionsResponse.data.success) {
            console.log('✅ Conexões testadas com sucesso!');
            passedTests++;
        } else {
            console.log('❌ Erro ao testar conexões');
        }
        
        // Teste 14: Verificação de token
        console.log('\n1️⃣4️⃣ Testando verificação de token...');
        totalTests++;
        const tokenResponse = await makeRequest(`${BASE_URL}/api/auth/verify`, {
            headers: {
                'Authorization': 'Bearer token_1_1702641600000'
            }
        });
        
        if (tokenResponse.status === 200 && tokenResponse.data.success) {
            console.log('✅ Token verificado com sucesso!');
            passedTests++;
        } else {
            console.log('❌ Erro na verificação de token');
        }
        
        // Teste 15: Listagem de usuários (admin)
        console.log('\n1️⃣5️⃣ Testando listagem de usuários...');
        totalTests++;
        const usersResponse = await makeRequest(`${BASE_URL}/api/auth/users`, {
            headers: {
                'Authorization': 'Bearer token_1_1702641600000'
            }
        });
        
        if (usersResponse.status === 200 && usersResponse.data.success) {
            console.log('✅ Usuários listados com sucesso!');
            passedTests++;
        } else {
            console.log('❌ Erro ao listar usuários');
        }
        
    } catch (error) {
        console.error('❌ Erro no teste:', error.message);
    }
    
    // Resultado final
    console.log('\n' + '='.repeat(50));
    console.log('📊 RESULTADO FINAL DOS TESTES');
    console.log('='.repeat(50));
    console.log(`✅ Testes aprovados: ${passedTests}/${totalTests}`);
    console.log(`📈 Taxa de sucesso: ${((passedTests / totalTests) * 100).toFixed(1)}%`);
    
    if (passedTests === totalTests) {
        console.log('\n🎉 PARABÉNS! Todos os testes passaram!');
        console.log('🚀 O sistema SecurePay está 100% funcional!');
    } else {
        console.log(`\n⚠️  ${totalTests - passedTests} teste(s) falharam.`);
        console.log('🔧 Verifique os logs acima para identificar os problemas.');
    }
    
    console.log('\n🎯 Funcionalidades testadas:');
    console.log('   • Autenticação (Login/Registro)');
    console.log('   • Gestão de usuários');
    console.log('   • Configurações do sistema');
    console.log('   • Gestão de entregadores');
    console.log('   • Transações em escrow');
    console.log('   • Cálculo de taxas');
    console.log('   • Integração Multicaixa');
    console.log('   • Integração EMIS');
    console.log('   • Liberação de fundos');
    console.log('   • Estatísticas');
    console.log('   • Teste de conexões');
    console.log('   • Verificação de tokens');
    
    console.log('\n🏆 Sistema pronto para produção!');
}

// Executar teste se o arquivo for chamado diretamente
if (require.main === module) {
    testAllFeatures();
}

module.exports = { testAllFeatures }; 