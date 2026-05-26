# TODO - SecurePay Frontend Futurístico

- [ ] 1) Criar tema futurístico reutilizável (glassmorphism, gradientes, tokens visuais)
- [x] 2) Aplicar o novo tema ao painel admin (`public/admin.html`)
- [x] 3) Melhorar UX base (toasts, feedback visual, estados)
- [ ] 4) Garantir responsividade e consistência de componentes
- [ ] 5) Validar funcionamento manual do painel após melhorias
- [ ] 6) Propagar padrão visual para restantes páginas públicas (próxima fase)
- [ ] 7) Aplicar melhorias futurísticas em `public/index.html`, `public/login.html` e `public/register.html`
  - [x] 7.1) `public/login.html` atualizado para tema futurístico + toast UX
  - [x] 7.2) `public/register.html` atualizado para tema futurístico + toast UX
  - [ ] 7.3) `public/index.html` alinhado com o novo design system
- [x] 8) Aplicar melhorias futurísticas em `public/seller-dashboard.html`, `public/delivery-dashboard.html`, `public/delivery-tracking.html`, `public/users.html`
  - [x] 8.1) `public/seller-dashboard.html` tema dual (claro/escuro) + toasts
  - [x] 8.2) `public/delivery-dashboard.html` tema dual (claro/escuro) + toasts
  - [x] 8.3) `public/delivery-tracking.html` tema dual (claro/escuro) + toasts
  - [x] 8.4) `public/users.html` tema dual (claro/escuro) + toasts
- [ ] 9) Executar thorough testing completo (frontend + API edge cases via curl) e corrigir achados

## Plano de execução atual (retomada)

- [x] A) Revisar estado atual e identificar pendências do TODO
- [x] B) Finalizar `public/delivery-tracking.html` com consistência visual/responsiva e UX de toast
- [x] C) Finalizar `public/users.html` com consistência visual/responsiva e UX de toast
- [x] D) Atualizar progresso no TODO (8.3 e 8.4)

## Progresso
- [x] A concluído.
- [x] B concluído.
- [x] C concluído.
- [x] D concluído.

## Plano de correção UX dashboard (notificações + perfil)
- [x] E1) Implementar dropdown funcional de notificações em `public/dashboard.html`
- [x] E2) Implementar dropdown funcional de perfil de utilizador no header
- [x] E3) Implementar modais funcionais: editar perfil e alterar senha
- [x] E4) Tornar toggles de segurança interativos (2FA/email/SMS)
- [x] E5) Testar manualmente no browser todas as novas interações

## Plano de correção global (corrigir tudo e melhorar)
- [ ] G1) Hardening do backend em `src/app.js` (helmet/cors/rate-limit, handlers de erro)
- [ ] G2) Robustez de autenticação em `src/routes/auth.js` (validação, parsing seguro de token, normalização de input)
- [ ] G3) Padronização estrutural entre `src/middleware/` e `src/middlewares/`
- [ ] G4) Testes API critical-path via curl (auth/admin/multicaixa/emis/tracking)
- [ ] G5) Thorough testing frontend (login/register/admin/dashboard/seller/delivery/tracking/users)
- [ ] G6) Corrigir achados de testes e consolidar melhorias finais
