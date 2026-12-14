# Instalação ZUPPI

## Local

Requisitos: Node.js 22+ e npm.

```bash
npm ci
npm run dev
```

Crie `.env.local` a partir de `.env.example`. Sem Supabase configurado, login, cadastro comercial, criação de lojas e painéis protegidos não operam.

## Supabase

1. Crie um projeto Supabase.
2. No SQL Editor, execute as migrations em ordem (`20261214030139_initial_marketplace.sql` e `20261214040000_mission02_merchant_catalog_read.sql`) num projeto vazio.
3. Configure URL e chave pública `anon` em `.env.local` ou no ambiente de hospedagem.
4. Configure Auth por e-mail e URLs de retorno do app.
5. Provisione manualmente a primeira conta `administrator` no SQL Editor usando um operador autorizado. Confirme a identidade do usuário antes de alterar o papel; nunca exponha credenciais de banco.

Perfil/endereço e operações do painel exigem sessão autenticada. Valide políticas/RPCs num projeto de desenvolvimento antes de qualquer implantação. A aplicação não executa migrations automaticamente.

## Vercel

Importe o repositório, use build `npm run build`, saída `dist` e Node.js 22. Adicione somente `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` no ambiente.

## Instalação Android

Publique por HTTPS. No Chrome Android, escolha “Instalar aplicativo” ou “Adicionar à tela inicial”. O manifest e o service worker são gerados no build.
