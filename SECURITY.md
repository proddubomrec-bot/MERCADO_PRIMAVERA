# Segurança ZUPPI

- Nunca embuta `service_role` ou outra chave secreta em código ou variáveis `VITE_*`.
- Todas as tabelas públicas têm RLS. Permissões SQL também são reduzidas por tabela/coluna.
- Registro público cria apenas `customer`; não se confia em metadados para papel.
- Solicitações comerciais guardam dados empresariais privados e só são legíveis pelo solicitante e administração. Aprovação administrativa usa RPC restrita.
- Administradores são criados manualmente pelo operador do projeto Supabase. Não existe função pública para criar ou promover administradores; admins não podem alterar o próprio papel por RPC ou atualização de perfil.
- Lojas são criadas por `create_store` após aprovação comercial, sempre com proprietário autenticado e estado pendente. Status e titularidade não são editáveis pelo comerciante.
- Operadores de loja têm acesso somente aos estabelecimentos com membership próprio. Papel `staff` não pode alterar catálogo/pedidos.
- A leitura de produtos/imagens de lojas ainda não públicas é limitada aos operadores owner/manager daquela loja e à administração; clientes continuam vendo apenas catálogo público.
- `create_order` deriva preços/frete do banco, bloqueia estoque, valida payloads e grava itens/total atomicamente. Alterações de estado são validadas e registradas; campos financeiros/proprietário são imutáveis.
- O bucket público `store-assets` é somente para imagens públicas (JPEG/PNG/WebP, até 5 MiB). Escrita exige membership de operador e pasta raiz UUID da própria loja. Não armazene documentos ou dados privados nesse bucket.
- Frontend e testes não substituem validação da migration num projeto Supabase isolado. Revisar regras de negócio, auditoria, rate limiting, termos e conformidade antes de produção.
