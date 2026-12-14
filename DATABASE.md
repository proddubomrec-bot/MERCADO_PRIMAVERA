# Banco de dados

As migrations ficam em `supabase/migrations`.

## Entidades

`profiles`, `stores`, `store_members`, `products`, `categories`, `product_images`, `promotions`, `addresses`, `carts`, `cart_items`, `orders`, `order_items`, `order_status_history` e `store_subscriptions`.

## Segurança

Todas as tabelas possuem RLS. Clientes só podem ler/manipular endereços, carrinhos e dados próprios. Comerciantes são isolados por `store_members`; administradores são identificados por perfil protegido.

O perfil é criado pela trigger `handle_new_user`. A trigger `protect_profile_role` impede que o cliente promova a própria conta.

## Pedido seguro

Use a função RPC `create_order(address_id, store_id, items, notes)`. O preço é lido do banco, o estoque é bloqueado e debitado na transação, e itens/total são gravados pelo servidor. O navegador não envia preço nem total confiável.

## Aplicação

1. Crie um projeto gratuito no Supabase.
2. Configure `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`.
3. Execute a migration pelo SQL Editor ou Supabase CLI.
4. Configure a autenticação por e-mail na dashboard.
