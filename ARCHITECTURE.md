# Arquitetura ZUPPI

## Organização

O cliente está em `src/`, organizado por componentes, páginas, layouts, módulos de domínio, serviços, hooks, tipos, configuração e estilos. Banco e políticas ficam em `supabase/migrations`.

## Fluxos reais nesta base

- `profiles.role` é criado como `customer` no registro; metadados do cliente não controlam papéis.
- Clientes autenticados enviam uma solicitação comercial por `apply_for_merchant`.
- Um administrador já provisionado aprova ou recusa a solicitação. A aprovação pode definir o papel merchant, mas nunca o próprio papel.
- Comerciantes aprovados criam lojas via `create_store`; a loja inicia pendente e só a administração pode publicá-la.
- A criação de pedidos, quando integrada a uma interface, deve chamar `create_order`; preços e estoque são calculados no banco.

## Rotas

Públicas: `/`, `/explorar`, `/categorias`, `/loja/:storeId`, `/login`, `/cadastro`, `/vender`.

Protegidas no cliente e novamente no banco: `/comerciante` (merchant), `/administracao` (administrator). A proteção visual não substitui RLS.

## Demonstrações e limitações

`src/services/demoData.ts` contém lojas e produtos fictícios. Busca e navegação operam apenas sobre esses exemplos. Checkout, gestão de catálogo, entrega, cobrança e métricas comerciais não estão implementados nem são apresentados como dados reais.

## PWA e hospedagem

Vite PWA gera manifest e service worker; o cache de Storage é limitado a imagens públicas. A aplicação é estática e compatível com Vercel. Exige HTTPS para instalação.
