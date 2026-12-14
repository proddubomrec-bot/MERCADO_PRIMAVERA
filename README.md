# ZUPPI

Fundação mobile-first para um marketplace regional que conecta clientes a estabelecimentos locais. A aplicação usa React, TypeScript, Vite, Tailwind CSS, Supabase e PWA.

## Situação da versão

- Marca, manifest, splash screen e ícones identificam ZUPPI.
- Telas públicas exibem exemplos claramente marcados; busca de produtos, detalhes e carrinho estão disponíveis, mas o carrinho é temporário e checkout/criação de pedidos continuam desativados.
- Cadastro de cliente usa Supabase Auth quando configurado.
- Comerciantes enviam solicitação para aprovação administrativa. Apenas contas aprovadas podem cadastrar lojas, que também exigem aprovação antes de ficarem públicas.
- RLS separa perfis, solicitações, lojas, pedidos e endereços.
- Painel comercial permite catálogo, disponibilidade e consulta/atualização autorizada de pedidos; não há compra ou pagamento pela interface.
- O painel administrativo mostra as últimas 50 lojas, contas e pedidos, além das revisões pendentes.
- Papéis de administrador são provisionados fora do cadastro público, diretamente pelo operador do Supabase.

## Comandos

Requer Node.js 22 ou superior.

```bash
npm ci
npm run dev
npm run lint
npm test
npm run build
npm run preview
```

## APK Android

O workflow **Android APK** gera um APK de depuração para instalação e testes. Depois de uma execução concluída, baixe `zuppi-debug-apk` em **Actions → Android APK → Artifacts**.

## Configuração externa

Copie `.env.example` para `.env.local` e informe URL e chave pública `anon` do Supabase. Nunca use `service_role` no navegador ou em variáveis `VITE_*`.

Siga `INSTALLATION.md` e revise `ARCHITECTURE.md`, `DATABASE.md` e `SECURITY.md` antes de implantar.
