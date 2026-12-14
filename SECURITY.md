# Segurança

- Nunca use `SUPABASE_SERVICE_ROLE_KEY` em código ou variáveis `VITE_*`.
- Mantenha RLS habilitado em todas as tabelas.
- Valide entrada no cliente, mas considere todas as validações do servidor como autoridade.
- A função `create_order` usa preço e estoque do banco; o cliente envia apenas produto, quantidade e endereço.
- Papéis ficam em `profiles`; a própria conta não pode elevar o próprio papel.
- Use `store_members` para autorizar comerciantes em cada estabelecimento.
- No Storage, arquivos ficam no bucket público `store-assets`; somente membros da loja podem alterar objetos sob o diretório da loja.
- Revise políticas antes de produção e habilite confirmação de e-mail conforme o risco.
