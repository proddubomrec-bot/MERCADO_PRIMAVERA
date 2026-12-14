# Mercado Primavera

Infraestrutura inicial de um marketplace regional para mercados, supermercados, mercearias e pequenos comerciantes. O projeto é mobile-first, instala-se como PWA no Android e funciona como base para expansão.

## Estado atual

- Interface React, TypeScript, Vite e Tailwind CSS.
- Páginas de início, exploração, categorias, estabelecimento, login, cadastro, comerciante e administração.
- Dados demonstrativos claramente identificados como dados demo.
- Supabase configurável por variáveis de ambiente.
- Migration SQL com entidades, índices, RLS e validação server-side de pedidos.
- Manifest, service worker seguro e ícones provisórios PWA.
- GitHub Actions com lint, testes e build.

## Comandos

```bash
npm install
npm run dev
npm test
npm run lint
npm run build
npm run preview
```

## Supabase e hospedagem

Copie `.env.example` para `.env.local` e informe apenas a URL do projeto e a chave pública `anon`. Nunca coloque `service_role` no código ou em variáveis `VITE_*`.

Consulte `INSTALLATION.md`, `DATABASE.md`, `SECURITY.md` e `ARCHITECTURE.md`.
