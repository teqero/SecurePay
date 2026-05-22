# SecurePay - Sistema de Intermediação Segura

## 🚀 Sobre o Projeto

O **SecurePay** é um sistema completo de intermediação segura (escrow) desenvolvido especificamente para o contexto angolano. O sistema permite que compradores e vendedores realizem transações seguras, com o dinheiro sendo mantido em uma conta de garantia até a confirmação da entrega.

## ✨ Funcionalidades Principais

### 🔐 Sistema de Intermediação Segura
- **Conta de garantia** para transações
- **Liberação condicional** de fundos
- **Taxa de comissão** configurável (10% padrão)
- **Gestão de descontos** personalizada
- **Sistema de entregadores** com taxas variáveis

### 👥 Gestão de Usuários
- **Administrador**: Gestão completa do sistema
- **Vendedor**: Gestão de produtos e vendas
- **Comprador**: Compras e acompanhamento
- **Entregador**: Gestão de entregas e rotas
- **Funcionário**: Suporte e operações

### 💳 Integrações de Pagamento
- **Multicaixa Express** (simulado)
- **EMIS Express** (simulado)
- **Pagamento por referência**
- **Verificação de status** em tempo real
- **Callbacks** para confirmação

### 🎨 Interface Moderna
- **Design responsivo** com Tailwind CSS
- **UX/UI otimizada** para contexto angolano
- **Dashboards específicos** para cada tipo de usuário
- **Navegação intuitiva** e acessível

## 🛠️ Tecnologias Utilizadas

- **Backend**: Node.js, Express.js
- **Frontend**: HTML5, Tailwind CSS, JavaScript ES6+
- **Autenticação**: JWT (simulado)
- **Pagamentos**: Multicaixa Express, EMIS Express
- **Banco de Dados**: In-memory (simulado)
- **Deploy**: Local/Cloud

## 📦 Instalação

### Pré-requisitos
- Node.js (versão 14 ou superior)
- npm ou yarn

### Passos para Instalação

1. **Clone o repositório**
```bash
git clone https://github.com/seu-usuario/securepay.git
cd securepay
```

2. **Instale as dependências**
```bash
npm install
```

3. **Configure as variáveis de ambiente**
```bash
# Crie um arquivo .env na raiz do projeto
cp .env.example .env
```

4. **Configure as credenciais de pagamento**
```env
# Multicaixa Express
MULTICAIXA_API_URL=https://api.multicaixa.ao
MULTICAIXA_MERCHANT_ID=seu_merchant_id
MULTICAIXA_SECRET_KEY=sua_chave_secreta

# EMIS Express
EMIS_API_URL=https://api.emis.ao
EMIS_MERCHANT_ID=seu_merchant_id
EMIS_SECRET_KEY=sua_chave_secreta
```

5. **Inicie o servidor**
```bash
npm run dev
```

6. **Acesse a aplicação**
- URL: http://localhost:3001
- Login: http://localhost:3001/login
- Admin: http://localhost:3001/admin

## 🧪 Testes

### Executar todos os testes
```bash
node test-final.js
```

### Testes específicos
```bash
# Teste de integrações
node test-integrations.js

# Teste administrativo
node test-admin.js
```

## 📱 Componente Mobile (Android e iOS)

Foi adicionada uma aplicacao mobile em [mobile/package.json](mobile/package.json), preparada com Expo para correr em Android e iOS.

### O que esta incluido

- App mobile com navegacao por abas simples
- Tela Home com resumo funcional do SecurePay
- Tela Login integrada ao endpoint `/api/auth/login`
- Tela API para verificar conectividade com `/health` e `/api/test`
- Configuracao de URL da API por variavel de ambiente

### Como executar o mobile

1. Entrar na pasta mobile:

```bash
cd mobile
```

2. Instalar dependencias:

```bash
npm install
```

3. Configurar URL da API (opcional, recomendado em dispositivo fisico):

```bash
cp .env.example .env
```

4. Iniciar Expo:

```bash
npm run start
```

5. Abrir no simulador/emulador:

- Android: `npm run android`
- iOS: `npm run ios`

### URL da API no mobile

- Android emulator: `http://10.0.2.2:3001`
- iOS simulator: `http://localhost:3001`
- Dispositivo fisico: usar o IP local da maquina no `.env`


## 👤 Usuários de Teste

### Administrador
- **Email**: admin@securepay.ao
- **Senha**: admin123
- **Acesso**: Painel administrativo completo

### Vendedor
- **Email**: maria@securepay.ao
- **Senha**: vendedor123
- **Acesso**: Dashboard de vendedor

### Entregador
- **Email**: carlos@delivery.ao
- **Senha**: entregador123
- **Acesso**: Dashboard de entregador

### Comprador
- **Email**: pedro@email.com
- **Senha**: comprador123
- **Acesso**: Dashboard de comprador

## 📊 Funcionalidades Testadas

✅ **Autenticação** (Login/Registro)  
✅ **Gestão de usuários**  
✅ **Configurações do sistema**  
✅ **Gestão de entregadores**  
✅ **Transações em intermediação segura**  
✅ **Cálculo de taxas**  
✅ **Integração Multicaixa**  
✅ **Integração EMIS**  
✅ **Liberação de fundos**  
✅ **Estatísticas**  
✅ **Teste de conexões**  
✅ **Verificação de tokens**  

## 🏗️ Estrutura do Projeto

```
SecurePay/
├── public/                 # Arquivos estáticos
│   ├── index.html         # Dashboard principal
│   ├── login.html         # Página de login
│   ├── register.html      # Página de registro
│   ├── admin.html         # Painel administrativo
│   ├── dashboard.html     # Dashboard do comprador
│   ├── seller-dashboard.html # Dashboard do vendedor
│   └── delivery-dashboard.html # Dashboard do entregador
├── src/
│   ├── app.js            # Aplicação principal
│   ├── routes/           # Rotas da API
│   │   ├── auth.js       # Autenticação
│   │   ├── admin.js      # Administração
│   │   ├── multicaixa.js # Integração Multicaixa
│   │   └── emis.js       # Integração EMIS
│   └── models/           # Modelos de dados
├── test-final.js         # Teste completo
├── test-integrations.js  # Teste de integrações
├── test-admin.js         # Teste administrativo
├── package.json          # Dependências
└── README.md            # Documentação
```

## 🔧 Configurações

### Variáveis de Ambiente

```env
# Servidor
PORT=3001
NODE_ENV=development

# Multicaixa Express
MULTICAIXA_API_URL=https://api.multicaixa.ao
MULTICAIXA_MERCHANT_ID=seu_merchant_id
MULTICAIXA_SECRET_KEY=sua_chave_secreta

# EMIS Express
EMIS_API_URL=https://api.emis.ao
EMIS_MERCHANT_ID=seu_merchant_id
EMIS_SECRET_KEY=sua_chave_secreta

# Segurança
JWT_SECRET=sua_chave_jwt_secreta
BCRYPT_ROUNDS=12
```

### Configurações do Sistema

- **Taxa de comissão**: 10% (configurável)
- **Taxa mínima de entrega**: AOA 2.000
- **Taxa máxima de entrega**: AOA 15.000
- **Tempo limite de intermediação**: 72 horas
- **Moedas suportadas**: AOA, USD, EUR

## 🚀 Deploy

### Desenvolvimento
```bash
npm run dev
```

### Produção
```bash
npm start
```

### Docker (opcional)
```bash
docker build -t securepay .
docker run -p 3001:3001 securepay
```

## 🔒 Segurança

- **Autenticação JWT** para todas as rotas protegidas
- **Validação de entrada** em todas as APIs
- **Rate limiting** para prevenir abusos
- **CORS** configurado adequadamente
- **Helmet** para headers de segurança
- **Sanitização** de dados de entrada

## 📈 Monitoramento

- **Logs estruturados** para debugging
- **Métricas de performance** em tempo real
- **Alertas** para falhas de integração
- **Dashboard** de monitoramento

## 🤝 Contribuição

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo `LICENSE` para mais detalhes.

## 📞 Suporte

- **Email**: suporte@securepay.ao
- **Telefone**: +244 923 000 000
- **Documentação**: [docs.securepay.ao](https://docs.securepay.ao)

## 🎯 Roadmap

- [ ] Integração com banco de dados PostgreSQL
- [ ] Sistema de notificações push
- [ ] App mobile nativo
- [ ] Integração com mais gateways de pagamento
- [ ] Sistema de relatórios avançados
- [ ] API pública para desenvolvedores

---

**SecurePay - Sistema de Intermediação Segura**  
*Segurança e confiança em cada transação* 🛡️ 