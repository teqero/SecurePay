const baseUrl = 'http://localhost:3001';

async function request(method, path, body, token) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined
  });

  const text = await res.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    data = text;
  }

  return { status: res.status, data };
}

function logResult(name, result) {
  console.log(`\n[${name}] status=${result.status}`);
  console.log(JSON.stringify(result.data, null, 2));
}

(async () => {
  try {
    const health = await request('GET', '/health');
    logResult('GET /health', health);

    const apiTest = await request('GET', '/api/test');
    logResult('GET /api/test', apiTest);

    const loginAdmin = await request('POST', '/api/auth/login', {
      email: 'admin@securepay.ao',
      password: 'admin123'
    });
    logResult('POST /api/auth/login (admin)', loginAdmin);
    const adminToken = loginAdmin?.data?.token;

    const verifyAdmin = await request('GET', '/api/auth/verify', null, adminToken);
    logResult('GET /api/auth/verify (admin)', verifyAdmin);

    const listUsers = await request('GET', '/api/auth/users', null, adminToken);
    logResult('GET /api/auth/users (admin)', listUsers);

    const registerBuyer = await request('POST', '/api/auth/register', {
      firstName: 'Ana',
      lastName: 'Teste',
      email: `ana.teste.${Date.now()}@mail.com`,
      phone: '923111222',
      accountType: 'buyer',
      password: 'Senha1234',
      confirmPassword: 'Senha1234',
      address: 'Rua Nova, Luanda'
    });
    logResult('POST /api/auth/register (buyer)', registerBuyer);

    const forgotPassword = await request('POST', '/api/auth/forgot-password', {
      email: 'admin@securepay.ao'
    });
    logResult('POST /api/auth/forgot-password', forgotPassword);

    const invalidTokenVerify = await request('GET', '/api/auth/verify', null, 'invalid.token');
    logResult('GET /api/auth/verify (invalid token)', invalidTokenVerify);

    const notFound = await request('GET', '/rota-inexistente');
    logResult('GET /rota-inexistente', notFound);

    const adminConfig = await request('GET', '/api/admin/config', null, adminToken);
    logResult('GET /api/admin/config', adminConfig);

    const multicaixaConfig = await request('GET', '/api/multicaixa/config');
    logResult('GET /api/multicaixa/config', multicaixaConfig);

    const emisConfig = await request('GET', '/api/emis/config');
    logResult('GET /api/emis/config', emisConfig);

    const trackingHealth = await request('GET', '/api/tracking/health');
    logResult('GET /api/tracking/health', trackingHealth);

    console.log('\nSmoke test finalizado.');
  } catch (error) {
    console.error('\nErro no smoke test:', error);
    process.exit(1);
  }
})();
