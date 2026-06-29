# 🚀 Guia de Deployment: SecurePay (Vercel + Supabase)

## 📋 Pré-requisitos

- [x] Conta GitHub com o repositório
- [x] Conta Vercel (https://vercel.com)
- [x] Conta Supabase (https://supabase.com)
- [x] Node.js 18+

---

## 🗄️ Passo 1: Configurar Supabase (PostgreSQL)

### 1.1 Criar Projeto Supabase

1. Aceda a https://supabase.com e faça login
2. Clique em **"New Project"**
3. Configure:
   - **Name:** `SecurePay`
   - **Organization:** Escolha sua organização
   - **Database Password:** Guarde esta password com segurança ⚠️
   - **Region:** Escolha mais próximo (ex: `eu-west-1` para Europa, ou `sa-east-1` para América do Sul)
4. Clique em **"Create new project"** (aguarde 2-5 minutos)

### 1.2 Obter Credenciais de Conexão

1. No Supabase, vá a **Settings → Database**
2. Em "Connection parameters", copie:
   - **Host:** `db.xxxxx.supabase.co`
   - **Port:** `5432`
   - **Username:** `postgres`
   - **Password:** A que definiu na criação
   - **Database:** `postgres`

### 1.3 Migrar Schema (Criar Tabelas)

1. Abra um terminal local
2. Configure variáveis de ambiente:
   ```bash
   $env:DB_HOST="seu_host_supabase"
   $env:DB_USER="postgres"
   $env:DB_PASSWORD="sua_password"
   $env:DB_NAME="postgres"
   $env:DB_PORT="5432"
   $env:NODE_ENV="development"
   ```

3. Execute as migrações (ou crie as tabelas manualmente a partir de `src/models/`)

---

## 🚀 Passo 2: Deploy no Vercel

### 2.1 Conectar GitHub ao Vercel

1. Aceda a https://vercel.com
2. Clique em **"New Project"**
3. Conecte sua conta GitHub (se não estiver)
4. Selecione o repositório `SecurePay`
5. Clique em **"Import"**

### 2.2 Configurar Variáveis de Ambiente

1. Na página de configuração do Vercel, vá a **"Environment Variables"**
2. Adicione cada variável (obtenha valores do Supabase):

| Variável | Valor | Exemplo |
|----------|-------|---------|
| `DB_HOST` | Host do Supabase | `db.xxxxx.supabase.co` |
| `DB_PORT` | `5432` | `5432` |
| `DB_NAME` | `postgres` | `postgres` |
| `DB_USER` | `postgres` | `postgres` |
| `DB_PASSWORD` | Password do Supabase | `*****` |
| `JWT_SECRET` | Chave secreta (mínimo 32 chars) | `sua_chave_super_secreta_aqui` |
| `CORS_ORIGIN` | Seu domínio Vercel | `https://seu-app.vercel.app` |
| `NODE_ENV` | `production` | `production` |

### 2.3 Deploy

1. Clique em **"Deploy"**
2. Aguarde (2-5 minutos)
3. Após sucesso, receberá URL: `https://seu-app.vercel.app`

---

## ✅ Verificar Deployment

### Testar Conexão com Base de Dados

```bash
curl https://seu-app.vercel.app/api/health
```

Resposta esperada:
```json
{
  "status": "ok",
  "database": "connected"
}
```

### Testar Rotas Principais

```bash
# Listar usuários
curl https://seu-app.vercel.app/api/users

# Listar produtos
curl https://seu-app.vercel.app/api/products

# Status de pagamentos
curl https://seu-app.vercel.app/api/payments
```

---

## 🔒 Segurança em Produção

- ✅ JWT_SECRET: Gerar chave forte (mínimo 32 caracteres aleatórios)
- ✅ DB_PASSWORD: Nunca compartilhar ou fazer commit
- ✅ CORS_ORIGIN: Configurar apenas domínios confiáveis
- ✅ Helmet: Configurado para segurança HTTP
- ✅ Rate Limiting: Ativado em rotas sensíveis

### Gerar JWT_SECRET Forte

```bash
# No terminal PowerShell:
-join ((65..90) + (97..122) + (48..57) | Get-Random -Count 32 | % {[char]$_})
```

---

## 🐛 Troubleshooting

### Erro: "Cannot connect to database"

1. Verifique se as credenciais Supabase estão corretas
2. Verifique se o IP Vercel está na whitelist do Supabase:
   - Supabase → Settings → Database → Add allowed IPs → Add 0.0.0.0/0 (apenas dev)

### Erro: "CORS error"

1. Verifique `CORS_ORIGIN` no Vercel
2. Deve corresponder ao seu domínio Vercel ou frontend

### Aplicação lenta

1. Verifique conexão Supabase (latência de rede)
2. Considere upgrade de recursos no Supabase

---

## 📱 Deploy da App Mobile (React Native)

### Opção 1: Expo (Recomendado)

```bash
cd mobile
npm install
npx expo build:android
npx expo build:ios
```

### Opção 2: Build Local

```bash
cd mobile
npm run android
npm run ios
```

---

## 🔄 Atualizações Futuras

Após fazer push para GitHub:

```bash
git push origin main
```

Vercel detecta automaticamente e faz redeploy.

---

## 📞 Contato & Suporte

- **Vercel Docs:** https://vercel.com/docs
- **Supabase Docs:** https://supabase.com/docs
- **SecurePay Issues:** GitHub Issues

---

## ✨ Próximos Passos

- [ ] Configurar CI/CD automático
- [ ] Adicionar monitoramento com Sentry/LogRocket
- [ ] Configurar backups automáticos Supabase
- [ ] Domínio customizado (ex: api.securepay.ao)
- [ ] SSL/TLS (automático no Vercel)

