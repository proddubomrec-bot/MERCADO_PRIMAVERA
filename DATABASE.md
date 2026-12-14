# Banco de dados ZUPPI

Migration inicial: `supabase/migrations/20261214030139_initial_marketplace.sql`.

Migration da Missão 02: `supabase/migrations/20261214040000_mission02_merchant_catalog_read.sql` permite leitura do catálogo privado da própria loja por operadores autorizados (owner/manager) e administração, mantendo as políticas de escrita e RLS existentes.

## Entidades

`profiles`, `merchant_applications`, `stores`, `store_members`, `products`, `categories`, `product_images`, `promotions`, `addresses`, `carts`, `cart_items`, `orders`, `order_items`, `order_status_history` e `store_subscriptions`.

## Provisionamento de acesso

O trigger `handle_new_user` cria todo perfil com papel `customer` e ignora metadados de papel fornecidos pelo usuário. `apply_for_merchant` registra o pedido; somente administrador existente pode aprovar via `approve_merchant`. Não há fluxo público de promoção para administrador: a primeira conta administrativa precisa ser provisionada manualmente pelo operador no Supabase, em ambiente confiável.

`create_store` só aceita perfis merchant aprovados, grava o proprietário a partir de `auth.uid()`, cria o vínculo owner e deixa a loja pendente. `review_store` é reservado à administração. Não há inserção pública ou alteração de propriedade/membership de lojas.

## Acesso e dados públicos

RLS está habilitada em todas as tabelas. Usuários não leem dados privados de outros clientes. Lojas ativas, produtos ativos, categorias e imagens públicas podem ser lidos anonimamente; lojas pendentes só são visíveis ao próprio comerciante e à administração. Endereços só são acessíveis ao cliente, administração e à loja que tem pedido relacionado.

## Pedidos

`create_order(address_id, store_id, items, notes)` aceita apenas itens/quantidades, recusa arrays vazios/nulos e duplicidades, valida loja/endereço/estoque, bloqueia linhas de produto, e calcula preço, frete configurado e total no servidor. Nenhum total enviado pelo navegador é confiável.

Atualizações de pedido ocorrem via `update_order_status`, que limita transições e registra histórico; cancelamentos repõem estoque na mesma transação. Totais, endereço e proprietários ficam imutáveis.
