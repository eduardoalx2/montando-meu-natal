# Guia de Configuração — Hubla + Vercel + Upstash Redis + Resend

Este projeto utiliza autenticação sem senha por e-mail (código numérico de 6 dígitos) integrada automaticamente aos webhooks da **Hubla**, com persistência em **Upstash Redis** (produção na Vercel) e envio de e-mails via **Resend**.

---

## Arquitetura de Acesso

- **Amostra Gratuita:** a aba **Roteiro** (`/`), a página de vendas (`/vendas.html`) e a tela de login (`/entrar`) são públicas.
- **Conteúdo Pago Protegido no Servidor:**
  - As 5 abas pagas (**Ceia**, **Decor**, **Amigo**, **Jogos** e **Clima**) não ficam expostas nos arquivos estáticos públicos (`dist/`). Elas são entregues somente pela rota autenticada `GET /api/content/module?name=<aba>`.
  - O **Pack de Impressão** (`/kit-impressao` e `/kit-impressao.html`) também é entregue apenas pela rota autenticada `GET /api/content/kit-impressao` (exibindo paywall caso o usuário não tenha compra ativa).
- **Revogação Imediata:** toda checagem de sessão (`GET /api/auth/session` e rotas `/api/content/*`) consulta o status atual do comprador no armazenamento. Se um pedido for reembolsado ou cancelado na Hubla, o acesso cai imediatamente.

---

## Passo 1 — Banco de Dados (Upstash Redis)

Em desenvolvimento local, os dados são salvos em `.data/store.json` (com fallback automático em memória). Em produção na Vercel, configure o **Upstash Redis**:

1. No painel da **Vercel**, abra seu projeto e acesse **Storage** (ou **Marketplace → Upstash**).
2. Crie um banco **Upstash Redis** (ou conecte um existente).
3. Garanta que as seguintes variáveis estejam configuradas no projeto:
   - `UPSTASH_REDIS_REST_URL`
   - `UPSTASH_REDIS_REST_TOKEN`
   *(O código também detecta automaticamente `KV_REST_API_URL` e `KV_REST_API_TOKEN`, caso use variáveis legadas da Vercel KV).*

---

## Passo 2 — Envio de E-mail (Resend)

1. Crie uma conta em [resend.com](https://resend.com) e verifique seu domínio em **Domains**.
2. Gere uma API Key em **API Keys**.
3. Configure as variáveis na Vercel:
   - `RESEND_API_KEY`: sua chave `re_...`
   - `EMAIL_FROM`: remetente verificado, por exemplo:
     `Montando o meu Natal <acesso@seudominio.com.br>`

> Em desenvolvimento local (`NODE_ENV !== 'production'`), se `RESEND_API_KEY` estiver vazia, o código de 6 dígitos é impresso no console do servidor e exibido discretamente na tela `/entrar` via `devCode`.

---

## Passo 3 — Variáveis de Ambiente na Vercel

Cadastre em **Project Settings → Environment Variables** (para **Production** e **Preview**):

| Variável | Obrigatória (Prod) | Descrição |
| --- | --- | --- |
| `UPSTASH_REDIS_REST_URL` | Sim | URL REST do banco Upstash Redis |
| `UPSTASH_REDIS_REST_TOKEN` | Sim | Token REST do banco Upstash Redis |
| `HUBLA_WEBHOOK_TOKEN` | Sim | Segredo enviado pela Hubla no header `x-hubla-token` |
| `HUBLA_PRODUCT_ID` | Não | Se preenchido, processa apenas eventos desse ID de produto |
| `NEXT_PUBLIC_HUBLA_CHECKOUT_URL` | Recomendado | Link do checkout da Hubla para os botões "Desbloquear na Hubla" |
| `RESEND_API_KEY` | Sim | Chave de API do Resend |
| `EMAIL_FROM` | Sim | Remetente dos e-mails de OTP e boas-vindas |
| `AUTH_SECRET` | Sim | Segredo aleatório longo (`openssl rand -hex 32`) para cookies HMAC-SHA256 |
| `ADMIN_EMAILS` | Não | E-mails administrativos separados por vírgula com acesso garantido |
| `APP_URL` | Recomendado | URL final do app (ex.: `https://meu-natal.vercel.app`) |

---

## Passo 4 — Configurar Webhook na Hubla

1. Acesse o painel da **Hubla** → **Integrações** → **Webhooks**.
2. Crie um novo webhook apontando para:
   ```
   https://SEU-DOMINIO.vercel.app/api/webhooks/hubla
   ```
3. Configure o token de autenticação (enviado no header `x-hubla-token`) com o **mesmo valor** de `HUBLA_WEBHOOK_TOKEN`.
4. Selecione os seguintes eventos:
   - **Liberação de acesso (`active`) + envio de boas-vindas:**
     - `invoice.payment_succeeded`
     - `invoice.paid`
     - `customer.member_added`
     - `new_sale`
     - `subscription.activated`
   - **Revogação imediata (`revoked`):**
     - `customer.member_removed`
     - `invoice.refunded`
     - `subscription.deactivated`
     - `subscription.expired`
5. *(Opcional)* Se você vende outros produtos na mesma conta Hubla, copie o ID do produto e preencha em `HUBLA_PRODUCT_ID`.

---

## Passo 5 — Desenvolvimento e Testes Locais

1. Copie o arquivo de exemplo:
   ```bash
   cp .env.example .env.local
   ```
2. Instale as dependências e inicie o servidor local:
   ```bash
   npm install
   npm run dev
   ```
3. Acesse `http://localhost:3000`.
   - Em dev local, o e-mail `teste@app.com` tem acesso liberado automaticamente para testes rápidos (desativado em produção).
   - Para testar o fluxo real de webhook e reembolso via `curl`:
     ```bash
     # 1) Liberar comprador
     curl -X POST http://localhost:3000/api/webhooks/hubla \
       -H "Content-Type: application/json" \
       -H "x-hubla-token: dev-hubla-token" \
       -H "x-hubla-idempotency: evt-teste-1" \
       -d '{"type":"invoice.payment_succeeded","event":{"user":{"email":"cliente@exemplo.com","firstName":"Maria","lastName":"Silva"},"product":{"id":"prod_natal"}}}'

     # 2) Solicitar código de 6 dígitos
     curl -X POST http://localhost:3000/api/auth/request-code \
       -H "Content-Type: application/json" \
       -d '{"email":"cliente@exemplo.com"}'

     # 3) Verificar código e salvar cookie de sessão
     curl -c cookies.txt -X POST http://localhost:3000/api/auth/verify-code \
       -H "Content-Type: application/json" \
       -d '{"email":"cliente@exemplo.com","code":"CODIGO_AQUI"}'

     # 4) Checar sessão
     curl -b cookies.txt http://localhost:3000/api/auth/session

     # 5) Simular reembolso e conferir revogação imediata
     curl -X POST http://localhost:3000/api/webhooks/hubla \
       -H "Content-Type: application/json" \
       -H "x-hubla-token: dev-hubla-token" \
       -H "x-hubla-idempotency: evt-teste-2" \
       -d '{"type":"invoice.refunded","event":{"user":{"email":"cliente@exemplo.com"}}}'

     curl -b cookies.txt http://localhost:3000/api/auth/session
     ```

## Comandos Úteis

- `npm run build` — gera `dist/` (somente arquivos públicos) + `lib/generated/protected-assets.ts` e valida TypeScript.
- `npm run typecheck` — gera os assets protegidos e executa `tsc --noEmit`.
- `npm run lint` — executa ESLint nos endpoints, bibliotecas, scripts e scripts front-end do fluxo de acesso.
- `npm run dev` — constrói `dist/` e sobe o servidor local na porta `3000` (ou `PORT`).
