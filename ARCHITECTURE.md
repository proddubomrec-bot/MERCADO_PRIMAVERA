# Arquitetura ZUPPI

## Organização

O cliente está em `src/`, organizado por componentes, páginas, layouts, módulos de domínio, serviços, hooks, tipos, configuração e estilos. Banco e políticas ficam em `supabase/migrations`.

## Fluxos reais nesta base

- `profiles.role` é criado como `customer` no registro; metadados do cliente não controlam papéis.
- Clientes autenticados enviam uma solicitação comercial por `apply_for_merchant`.
- Um administrador já provisionado aprova ou recusa a solicitação. A aprovação pode definir o papel merchant, mas nunca o próprio papel.
- Comerciantes aprovados criam lojas via `create_store`; a loja inicia pendente e só a administração pode publicá-la.
- Operadores owner/manager consultam e mantêm o catálogo; consulta de pedidos e mudança de estado usam RLS e `update_order_status`.
- A interface permite pesquisa de produtos, detalhes, montagem temporária do carrinho, dados do perfil e endereços. Endereços são associados à sessão autenticada e protegidos por RLS.
- O carrinho não persiste após recarregar e não cria pedidos. Uma futura integração de checkout deve chamar `create_order`; preços, frete e estoque são calculados no banco.

## Rotas

Públicas: `/`, `/explorar`, `/categorias`, `/loja/:storeId`, `/loja/:storeId/produto/:productId`, `/carrinho`, `/login`, `/cadastro`, `/vender`.

Protegidas no cliente e novamente no banco: `/perfil` (usuário autenticado), `/comerciante` (merchant), `/administracao` (administrator). A proteção visual não substitui RLS.

## Demonstrações e limitações

`src/services/demoData.ts` contém lojas e produtos fictícios com ilustrações locais e identificação de demonstração. Sem Supabase configurado, busca e carrinho operam apenas sobre esses exemplos. Entrega, cobrança e criação de pedidos não estão implementadas nem são apresentadas como dados reais.

## PWA e hospedagem

Vite PWA gera manifest e service worker; o cache de Storage é limitado a imagens públicas. A aplicação é estática e compatível com Vercel. Exige HTTPS para instalação.
