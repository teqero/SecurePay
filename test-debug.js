const http = require('http');

console.log('🔍 TESTE DE DEBUG - SECUREPAY ESCROW');
console.log('======================================\n');

function makeRequest(path, method = 'GET', data = null) {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: 'localhost',
            port: 3001,
            path: path,
            method: method,
            headers: {
                'Content-Type': 'application/json'
            }
        };

        const req = http.request(options, (res) => {
            let body = '';
            res.on('data', (chunk) => {
                body += chunk;
            });
            res.on('end', () => {
                try {
                    const response = JSON.parse(body);
                    resolve({ status: res.statusCode, data: response });
                } catch (e) {
                    resolve({ status: res.statusCode, data: body });
                }
            });
        });

        req.on('error', (err) => {
            reject(err);
        });

        if (data) {
            req.write(JSON.stringify(data));
        }
        req.end();
    });
}

async function debugTests() {
    console.log('1. Testando rota de teste básica...');
    try {
        const response = await makeRequest('/api/test');
        console.log(`   Status: ${response.status}`);
        console.log(`   Resposta: ${JSON.stringify(response.data, null, 2)}`);
    } catch (error) {
        console.log(`   ❌ Erro: ${error.message}`);
    }

    console.log('\n2. Testando rota de saúde...');
    try {
        const response = await makeRequest('/health');
        console.log(`   Status: ${response.status}`);
        console.log(`   Resposta: ${JSON.stringify(response.data, null, 2)}`);
    } catch (error) {
        console.log(`   ❌ Erro: ${error.message}`);
    }

    console.log('\n3. Testando login com credenciais corretas...');
    try {
        const response = await makeRequest('/api/auth/login', 'POST', {
            email: 'admin@securepay.ao',
            password: 'admin123'
        });
        console.log(`   Status: ${response.status}`);
        console.log(`   Resposta: ${JSON.stringify(response.data, null, 2)}`);
    } catch (error) {
        console.log(`   ❌ Erro: ${error.message}`);
    }

    console.log('\n4. Testando login com credenciais incorretas...');
    try {
        const response = await makeRequest('/api/auth/login', 'POST', {
            email: 'admin@securepay.com',
            password: 'admin123'
        });
        console.log(`   Status: ${response.status}`);
        console.log(`   Resposta: ${JSON.stringify(response.data, null, 2)}`);
    } catch (error) {
        console.log(`   ❌ Erro: ${error.message}`);
    }

    console.log('\n5. Testando tracking de entrega...');
    try {
        const response = await makeRequest('/api/tracking/TXN001');
        console.log(`   Status: ${response.status}`);
        console.log(`   Resposta: ${JSON.stringify(response.data, null, 2)}`);
    } catch (error) {
        console.log(`   ❌ Erro: ${error.message}`);
    }

    console.log('\n6. Testando verificação de status Multicaixa...');
    try {
        const response = await makeRequest('/api/multicaixa/check-status', 'POST', {
            reference: 'MCX123456789'
        });
        console.log(`   Status: ${response.status}`);
        console.log(`   Resposta: ${JSON.stringify(response.data, null, 2)}`);
    } catch (error) {
        console.log(`   ❌ Erro: ${error.message}`);
    }

    console.log('\n7. Testando verificação de status EMIS...');
    try {
        const response = await makeRequest('/api/emis/check-status', 'POST', {
            reference: 'EMIS123456789'
        });
        console.log(`   Status: ${response.status}`);
        console.log(`   Resposta: ${JSON.stringify(response.data, null, 2)}`);
    } catch (error) {
        console.log(`   ❌ Erro: ${error.message}`);
    }

    console.log('\n8. Testando página de admin...');
    try {
        const response = await makeRequest('/admin');
        console.log(`   Status: ${response.status}`);
        console.log(`   Tipo de resposta: ${typeof response.data}`);
    } catch (error) {
        console.log(`   ❌ Erro: ${error.message}`);
    }

    console.log('\n9. Testando página de usuários...');
    try {
        const response = await makeRequest('/users');
        console.log(`   Status: ${response.status}`);
        console.log(`   Tipo de resposta: ${typeof response.data}`);
    } catch (error) {
        console.log(`   ❌ Erro: ${error.message}`);
    }

    console.log('\n📊 RESUMO DO DEBUG');
    console.log('==================');
    console.log('✅ Rotas que estão funcionando:');
    console.log('❌ Rotas que precisam de correção:');
    console.log('\n🔧 PROBLEMAS IDENTIFICADOS:');
    console.log('1. Verificar se as rotas POST estão configuradas corretamente');
    console.log('2. Verificar se os middlewares estão aplicados');
    console.log('3. Verificar se há erros de sintaxe nos arquivos de rota');
}

debugTests().catch(console.error); 