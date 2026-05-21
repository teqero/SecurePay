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

async function testAdminFeatures() {
    console.log('🧪 Testando funcionalidades administrativas...\n');
    
    try {
        // Teste 1: Obter configurações do sistema
        console.log('1️⃣ Testando obtenção de configurações...');
        const configResponse = await makeRequest(`${BASE_URL}/api/admin/config`);
        
        if (configResponse.status === 200 && configResponse.data.success) {
            console.log('✅ Configurações obtidas com sucesso!');
            console.log(`💰 Taxa de comissão: ${configResponse.data.config.commissionRate}%`);
            console.log(`🚚 Taxa mínima de entrega: AOA ${configResponse.data.config.minDeliveryFee}`);
            console.log(`⏰ Tempo limite de escrow: ${configResponse.data.config.escrowTimeout} horas`);
        } else {
            console.log('❌ Erro ao obter configurações');
        }
        
        // Teste 2: Atualizar configurações
        console.log('\n2️⃣ Testando atualização de configurações...');
        const updateResponse = await makeRequest(`${BASE_URL}/api/admin/config`, {
            method: 'PUT',
            body: {
                commissionRate: 12,
                minDeliveryFee: 2500,
                maxDeliveryFee: 18000,
                escrowTimeout: 96
            }
        });
        
        if (updateResponse.status === 200 && updateResponse.data.success) {
            console.log('✅ Configurações atualizadas com sucesso!');
            console.log(`💰 Nova taxa de comissão: ${updateResponse.data.config.commissionRate}%`);
            console.log(`🚚 Nova taxa mínima: AOA ${updateResponse.data.config.minDeliveryFee}`);
        } else {
            console.log('❌ Erro ao atualizar configurações');
        }
        
        // Teste 3: Listar entregadores
        console.log('\n3️⃣ Testando listagem de entregadores...');
        const partnersResponse = await makeRequest(`${BASE_URL}/api/admin/delivery-partners`);
        
        if (partnersResponse.status === 200 && partnersResponse.data.success) {
            console.log('✅ Entregadores listados com sucesso!');
            console.log(`👥 Total de entregadores: ${partnersResponse.data.total}`);
            partnersResponse.data.partners.forEach(partner => {
                console.log(`   - ${partner.name}: ${partner.zone} (AOA ${partner.deliveryFee})`);
            });
        } else {
            console.log('❌ Erro ao listar entregadores');
        }
        
        // Teste 4: Adicionar entregador
        console.log('\n4️⃣ Testando adição de entregador...');
        const addPartnerResponse = await makeRequest(`${BASE_URL}/api/admin/delivery-partners`, {
            method: 'POST',
            body: {
                name: 'Roberto Alves',
                phone: '923000004',
                email: 'roberto@delivery.ao',
                zone: 'Kilamba',
                deliveryFee: 8000
            }
        });
        
        if (addPartnerResponse.status === 200 && addPartnerResponse.data.success) {
            console.log('✅ Entregador adicionado com sucesso!');
            console.log(`👤 Nome: ${addPartnerResponse.data.partner.name}`);
            console.log(`📱 Telefone: ${addPartnerResponse.data.partner.phone}`);
            console.log(`🚚 Taxa: AOA ${addPartnerResponse.data.partner.deliveryFee}`);
        } else {
            console.log('❌ Erro ao adicionar entregador');
        }
        
        // Teste 5: Listar transações em escrow
        console.log('\n5️⃣ Testando listagem de transações em escrow...');
        const escrowResponse = await makeRequest(`${BASE_URL}/api/admin/escrow-transactions`);
        
        if (escrowResponse.status === 200 && escrowResponse.data.success) {
            console.log('✅ Transações em escrow listadas com sucesso!');
            console.log(`📊 Total de transações: ${escrowResponse.data.total}`);
            escrowResponse.data.transactions.forEach(txn => {
                console.log(`   - ${txn.id}: ${txn.product} (AOA ${txn.amount}) - ${txn.status}`);
            });
        } else {
            console.log('❌ Erro ao listar transações em escrow');
        }
        
        // Teste 6: Calcular taxas
        console.log('\n6️⃣ Testando cálculo de taxas...');
        const feesResponse = await makeRequest(`${BASE_URL}/api/admin/calculate-fees`, {
            method: 'POST',
            body: {
                amount: 150000,
                deliveryZone: 'Luanda Centro'
            }
        });
        
        if (feesResponse.status === 200 && feesResponse.data.success) {
            console.log('✅ Taxas calculadas com sucesso!');
            const calc = feesResponse.data.calculation;
            console.log(`💰 Valor do produto: AOA ${calc.productAmount}`);
            console.log(`💸 Comissão: AOA ${calc.commission}`);
            console.log(`🚚 Taxa de entrega: AOA ${calc.deliveryFee}`);
            console.log(`📦 Total: AOA ${calc.totalAmount}`);
            console.log(`👤 Entregador: ${calc.deliveryPartner || 'Não encontrado'}`);
        } else {
            console.log('❌ Erro ao calcular taxas');
        }
        
        // Teste 7: Liberar fundos do escrow
        console.log('\n7️⃣ Testando liberação de fundos do escrow...');
        const releaseResponse = await makeRequest(`${BASE_URL}/api/admin/escrow-transactions/TXN002/release`, {
            method: 'POST',
            body: {
                confirmedBy: 'João Silva'
            }
        });
        
        if (releaseResponse.status === 200 && releaseResponse.data.success) {
            console.log('✅ Fundos liberados com sucesso!');
            const txn = releaseResponse.data.transaction;
            console.log(`💰 Valor para vendedor: AOA ${txn.sellerAmount}`);
            console.log(`🚚 Valor para entregador: AOA ${txn.deliveryAmount}`);
            console.log(`💸 Comissão do sistema: AOA ${txn.commission}`);
        } else {
            console.log('❌ Erro ao liberar fundos');
        }
        
        // Teste 8: Estatísticas do sistema
        console.log('\n8️⃣ Testando estatísticas do sistema...');
        const statsResponse = await makeRequest(`${BASE_URL}/api/admin/statistics`);
        
        if (statsResponse.status === 200 && statsResponse.data.success) {
            console.log('✅ Estatísticas obtidas com sucesso!');
            const stats = statsResponse.data.statistics;
            console.log(`📊 Total de transações: ${stats.totalTransactions}`);
            console.log(`💰 Volume total: AOA ${stats.totalVolume.toLocaleString()}`);
            console.log(`🔒 Valor em escrow: AOA ${stats.escrowAmount.toLocaleString()}`);
            console.log(`📈 Taxa de sucesso: ${stats.successRate}%`);
            console.log(`👥 Entregadores ativos: ${stats.activeDeliveryPartners}`);
            console.log(`⏳ Transações pendentes: ${stats.pendingEscrowTransactions}`);
        } else {
            console.log('❌ Erro ao obter estatísticas');
        }
        
        // Teste 9: Testar conexões
        console.log('\n9️⃣ Testando conexões de pagamento...');
        const connectionsResponse = await makeRequest(`${BASE_URL}/api/admin/test-connections`, {
            method: 'POST'
        });
        
        if (connectionsResponse.status === 200 && connectionsResponse.data.success) {
            console.log('✅ Conexões testadas com sucesso!');
            const connections = connectionsResponse.data.connections;
            console.log(`📱 Multicaixa: ${connections.multicaixa.status} (${connections.multicaixa.responseTime})`);
            console.log(`💳 EMIS: ${connections.emis.status} (${connections.emis.responseTime})`);
        } else {
            console.log('❌ Erro ao testar conexões');
        }
        
    } catch (error) {
        console.error('❌ Erro no teste:', error.message);
    }
    
    console.log('\n🎉 Teste administrativo concluído!');
}

// Executar teste se o arquivo for chamado diretamente
if (require.main === module) {
    testAdminFeatures();
}

module.exports = { testAdminFeatures }; 