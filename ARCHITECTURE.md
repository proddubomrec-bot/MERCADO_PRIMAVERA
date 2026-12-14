# Arquitetura

## Organização

O projeto usa Vite/React e separa a interface em `components`, `pages`, `layouts`, `modules`, `services`, `hooks`, `types`, `config`, `utils` e `styles`. Os módulos funcionais estão preparados em `src/modules` e podem receber implementações específicas por domínio.

## Camadas

- **UI:** componentes responsivos, navegação React Router e Tailwind.
- **Dados demonstrativos:** `src/services/demoData.ts`, marcados como exemplos.
- **Integração:** `src/config/supabase.ts` cria o cliente apenas com variáveis públicas.
- **Infraestrutura:** migrations em `supabase/migrations`.
- **Entrega:** build estático compatível com Vercel.

## Navegação

As rotas principais são `/`, `/explorar`, `/categorias`, `/loja/:storeId`, `/login`, `/cadastro`, `/comerciante` e `/administracao`. Regras por papel devem ser aplicadas no Supabase e reforçadas no frontend antes de liberar novas telas administrativas.

## PWA

`vite-plugin-pwa` gera manifest e service worker. Navegações usam fallback SPA; imagens de Storage usam cache `CacheFirst` com expiração.
