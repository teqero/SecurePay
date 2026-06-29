# 🚀 SecurePay Deploy Quick Start

## ✅ Ficheiros Criados

1. **`vercel.json`** - Configuração Vercel
2. **`.env.example`** - Template de variáveis (NUNCA fazer commit de `.env`)
3. **`.gitignore`** - Protege credenciais & dependências
4. **`DEPLOYMENT_GUIDE.md`** - Guia completo passo-a-passo
5. **`deploy-setup.ps1`** - Script auxiliar (Windows PowerShell)

---

## 🎯 Próximos Passos (5 minutos)

### 1️⃣ Preparar Supabase (2 min)

```
1. Aceda a https://supabase.com
2. Clique "New Project"
3. Nome: SecurePay
4. Guarde a password ⚠️
5. Copie credenciais (Settings → Database)
```

### 2️⃣ Preparar Variáveis Locais (1 min)

```powershell
# Windows PowerShell
Copy-Item ".env.example" ".env"

# Edite .env com as credenciais do Supabase:
# DB_HOST=db.xxxxx.supabase.co
# DB_USER=postgres
# DB_PASSWORD=sua_password_aqui
```

### 3️⃣ Testar Localmente (1 min)

```bash
npm install
npm run dev

# Abra: http://localhost:3001/health
# Resultado esperado: ✅ "database": "connected"
```

### 4️⃣ Deploy Vercel (1 min)

```
1. Aceda a https://vercel.com
2. Clique "New Project"
3. Selecione repositório GitHub (SecurePay)
4. Preencha variáveis de ambiente (copie do `.env`)
5. Clique "Deploy"
```

---

## 🔗 URLs de Teste Após Deploy

| Recurso | URL |
|---------|-----|
| Health Check | `https://seu-app.vercel.app/health` |
| API Test | `https://seu-app.vercel.app/api/test` |
| Dashboard | `https://seu-app.vercel.app/dashboard` |
| Admin | `https://seu-app.vercel.app/admin` |

---

## ⚠️ Segurança Crítica

- ✅ **NUNCA** fazer commit de `.env`
- ✅ Usar variáveis de ambiente no Vercel
- ✅ JWT_SECRET deve ter 32+ caracteres
- ✅ DB_PASSWORD deve ser strong

---

## 🆘 Troubleshooting

| Erro | Solução |
|------|---------|
| `Cannot connect to database` | Verifique credenciais Supabase em `DEPLOYMENT_GUIDE.md` |
| `CORS error` | Adicione seu domínio Vercel a `CORS_ORIGIN` |
| `health check failed` | Verifique se app está rodando: `npm run dev` |

---

## 📞 Recursos

- **Vercel Docs:** https://vercel.com/docs
- **Supabase Setup:** https://supabase.com/docs/guides/getting-started
- **Environment Variables:** Veja `.env.example`
- **Full Guide:** Abra `DEPLOYMENT_GUIDE.md`

---

## ✨ Próxima Etapa?

Após deploy bem-sucedido:
- [ ] Configurar domínio customizado
- [ ] Adicionar CI/CD (GitHub Actions)
- [ ] Backups automáticos Supabase
- [ ] Monitoramento & Logging
- [ ] API Rate Limiting (já configurado ✅)

---

**👉 Comece por:** Rodar o script `deploy-setup.ps1` no PowerShell
