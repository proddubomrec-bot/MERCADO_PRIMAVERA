# Instalação

## Ambiente local

Requisitos: Node.js 20 ou superior e npm.

```bash
npm install
npm run dev
```

Crie `.env.local` a partir de `.env.example`. Sem credenciais, o projeto continua em modo demonstrativo.

## Supabase

No projeto Supabase, abra o SQL Editor e execute `supabase/migrations/20261214030139_initial_marketplace.sql`. Depois configure URL e chave pública `anon` no ambiente.

## Vercel

Importe o repositório na Vercel, mantenha o framework como Vite e adicione as duas variáveis `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` no painel de ambiente. O build é `npm run build` e a saída é `dist`.

## Instalação PWA no Android

Hospede por HTTPS. No Chrome Android, use o menu do navegador e escolha “Adicionar à tela inicial” ou “Instalar aplicativo”.
