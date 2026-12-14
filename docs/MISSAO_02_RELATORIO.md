# ZUPPI — Missão 02: auditoria e evolução do marketplace

## Diagnóstico inicial

Auditoria realizada na branch `feature/zuppi-mission-02`, criada a partir de `feature/zuppi-mission-01` no commit validado `288a8b3dc17a984bae3fa0006a541b7bcb990b98`. O repositório contém uma aplicação React/TypeScript/Vite, uma migration Supabase e uma suíte inicial de cinco testes.

| Área | Estado encontrado antes das alterações |
| --- | --- |
| Início, exploração, categorias e página de loja | Navegação e catálogo público implementados; localização, avaliações, distâncias e imagens da demonstração são exemplos. |
| Busca | Busca apenas por nome/categoria de estabelecimento; não pesquisa produtos. O filtro avançado está desativado. |
| Produto e compra | Cartões informativos disponíveis; não há detalhe independente, carrinho, revisão de pedido ou checkout. O botão de compra já está desativado. |
| Conta de cliente | Cadastro e login usam Supabase Auth quando configurado. Não há visualização/edição de perfil nem gestão de endereços na interface. |
| Comerciante | Solicitação, análise e criação da loja estão conectadas a RPCs; painel não oferece catálogo, gestão de disponibilidade nem consulta de pedidos. |
| Administração | Revisão de solicitações comerciais e lojas implementada; resumo geral, consulta de usuários, lojas e pedidos não implementados. |
| Supabase e segurança | Migration declara RLS, papéis, funções privilegiadas, validação de pedido no banco e políticas por proprietário/operador. A revisão foi estática; não há instância Supabase para teste de políticas/RPCs. |
| Mobile e acessibilidade | Há navegação inferior móvel e áreas de toque razoáveis, mas cartões de loja clicáveis não são controles acessíveis; a navegação não oferece carrinho/perfil e há estados sem tratamento visual consistente. |
| Erros e carregamento | Catálogo público trata erros e carregamento; alguns formulários e telas administrativas não têm estado de envio ou mensagens diferenciadas para integração ausente/falha. |
| TypeScript e duplicação | A compilação TypeScript não apresentou erros. Componentes de formulários e estados de carregamento são simples, sem duplicação relevante que justifique abstração nesta etapa. |

### Verificações da base

- `npm ci`: concluído; 0 vulnerabilidades reportadas pelo npm audit.
- `npm run lint`: aprovado.
- `npm test`: aprovado, 1 arquivo e 5 testes.
- `npm run build`: aprovado, incluindo compilação TypeScript e geração do PWA.
- Não foram executadas compras, pagamentos, operações administrativas reais nem migrations.

## Correções realizadas

- Busca de exploração agora procura estabelecimentos e produtos, preserva filtros de categoria e identifica claramente os exemplos. Cartões de estabelecimento passaram a links acessíveis; a navegação mobile inclui carrinho e perfil, e a tela volta ao topo ao trocar de rota.
- Criados detalhe do produto e carrinho temporário com quantidades, subtotal em centavos, validações de limite e estado vazio. Checkout e criação de pedidos permanecem desativados; não há pagamento nem ordem criada pelo cliente.
- Implementados visualização/edição de perfil, cadastro/remoção/seleção de endereço padrão e saída da conta, usando consultas associadas ao usuário autenticado.
- Painel comercial agora lista lojas autorizadas, apresenta informações básicas, altera disponibilidade da loja/produtos, cadastra/edita preços e consulta os últimos pedidos. Mudanças de status usam exclusivamente a RPC existente `update_order_status`.
- Painel administrativo ganhou visão das últimas 50 lojas, contas e pedidos, além das revisões já existentes. Nenhuma operação de papel é exposta ao cliente; aprovação usa as RPCs administrativas já protegidas.
- A revisão estática identificou que RLS não permitia a operadores consultar o catálogo de lojas ainda não públicas, bloqueando a gestão de produtos antes da publicação. Adicionada migration separada com políticas de leitura apenas para owner/manager da loja e administradores; políticas de escrita e RLS existentes não foram relaxadas.
- Imagens de exemplo passaram a usar ilustrações locais para evitar dependência de rede externa. Erros de autenticação, perfil, catálogo e operações de painel são apresentados; formulários de login/cadastro têm estado de envio.
- Documentação de instalação, arquitetura, banco, segurança e situação funcional foi atualizada.

## Funcionalidades implementadas

- **Dados demonstrativos:** início, lojas, produtos, localização e metadados ilustrativos; busca, detalhe e montagem do carrinho funcionam sobre essa amostra. Não representa disponibilidade real para compra.
- **Com Supabase configurado e migrations aplicadas:** catálogo público usa lojas/produtos reais; Auth permite cadastro/login; perfil e endereços consultam registros da conta; o comerciante consulta/edita apenas lojas autorizadas pela RLS; administração lê resumos protegidos e decide solicitações/lojas via RPC.
- **Não implementado de propósito:** checkout, criação de pedidos pela interface, pagamento, cobrança e integração de entrega. O botão de continuar está desativado e o carrinho não persiste após recarregar.
- Dados reais e políticas Supabase não puderam ser exercitados nesta sessão, pois não havia configuração de projeto/credenciais; as afirmações acima descrevem caminhos de código e permissões declaradas, não uma homologação em backend.

## Testes executados e resultados

- `npm ci`: concluído; 0 vulnerabilidades reportadas pelo npm audit.
- `npm run lint`: aprovado, sem avisos.
- `npm test`: aprovado; 3 arquivos, 15 testes cobrindo navegação/proteção, pesquisa, carrinho, subtotal/validações, estados vazios, preço e progressão de pedido do comerciante.
- `npm run build`: aprovado; compilação TypeScript, Vite e geração do PWA.
- Verificação visual via Playwright: início, detalhe de produto e carrinho; viewports 390×844 e 320×720 sem overflow horizontal. Após tornar ilustrações locais, console sem erros.
- `git diff --check`: aprovado.
- Não executados: migrations, teste de RPC/RLS contra um Supabase real, compras, pagamentos ou publicação.

## Limitações conhecidas

- O carrinho é mantido somente em memória e não persiste após recarga. Não existe envio de pedido/checkout.
- O ambiente atual não contém dados reais nem projeto Supabase configurado. As ações de conta, comércio e administração só funcionam com backend, sessão/papel adequados e migrations aplicadas.
- A migration de leitura de catálogo foi revisada estaticamente; sua aplicação e as permissões devem ser validadas em projeto Supabase de desenvolvimento antes de uso real.
- Distância, localização, avaliações e prazos da demonstração não são dados reais. Não há geolocalização, logística, pagamento ou cálculo final de entrega na interface.
- O painel administrativo exibe somente os 50 registros mais recentes de lojas, contas e pedidos. Os registros não incluem e-mail; contas são identificadas por nome e UUID.
- O CEP é validado por formato, sem consulta externa de endereço. A seleção de endereço padrão é feita pelo cliente e não possui restrição de unicidade no schema atual.

## Configurações externas necessárias

- Definir `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` em `.env.local`/ambiente de hospedagem; nunca usar `service_role` no navegador.
- Configurar Supabase Auth por e-mail, confirmação e URLs de retorno do app.
- Aplicar manualmente as migrations em ordem num projeto Supabase de desenvolvimento, revisar RLS/RPCs e só então provisionar usuários/lojas de teste.
- Provisionar a primeira conta administradora por operador autorizado no Supabase, fora do cadastro público.
- Para dados reais, cadastrar lojas, categorias, produtos e URLs de imagens no bucket `store-assets` conforme as políticas existentes.
- Integrações de pagamento, logística e localização exigirão decisões, credenciais e validação próprias; não foram inventadas nem conectadas.

## Pendências para a próxima missão

- Homologar RLS e RPCs com usuários separados de cliente, owner, manager, staff e administrator num ambiente Supabase isolado, incluindo testes de isolamento entre lojas/clientes.
- Definir fluxo de checkout/autorização antes de conectar `create_order`; validar atualização de preço/estoque e falhas transacionais no banco.
- Definir persistência segura do carrinho, regras reais de entrega/localização e gestão de imagens/categorias conforme requisitos do produto.
- Adicionar testes de integração do painel comercial e administrativo contra ambiente de teste; a suíte atual cobre cálculo/validação e guardas frontend, não simula autorização PostgreSQL.
