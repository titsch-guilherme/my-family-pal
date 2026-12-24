---
id: MEM-LOG-2026-12-13-39
iteracao: 39
status: ativo
data: 2026-12-13
executado_por: agente (Claude Code, Mac do responsável, worktree dazzling-shtern-5833ba)
pedido: thread "Projeto para criar app de gestão familiar" ([prompt](../../98-prompt/2026-12-13-004-corrigir-bugs-teste-modulo-01.md))
atualizado: 2026-12-13
resumo: "Correção dos bugs do teste manual do módulo 01 no web-app de dev: Família voltando ao Início, link de convite indisponível na landing de dev, atalhos do dependente recarregando a página, nome próprio que não atualizava (também no Android e no iOS) e textos pt-BR na interface en-US; na segunda rodada, aceite dos termos em dois cliques, papel antigo depois de promover ou rebaixar e \"Sair da conta\" para o dependente vinculado; três escolhas a confirmar na [ata](../08-governanca/atas-e-decisoes/2026-12-13-correcao-bugs-teste-modulo-01.md)"
---

# Iteração 39 — Correção dos bugs do teste manual do módulo 01

## Pedido

Corrigir os bugs que o teste manual do módulo 01 no web-app de dev encontrou, conferir se Android e iOS têm os mesmos defeitos e abrir um PR com testes. O responsável estava fora e pediu para seguir e documentar as escolhas.

## O que foi feito

Detalhe, causas e escolhas na [ata](../../08-governanca/atas-e-decisoes/2026-12-13-correcao-bugs-teste-modulo-01.md).

| Área | Entrega |
|---|---|
| web-app (shell) | Entrada (`/account/start`) não vira o último lugar de Família (B1); frase de termos do login vem do catálogo (B5) |
| web-app (família) | Atalhos do dependente com `Link` e `?member=<id>` (B3); nome editado aparece na hora, com releitura atrasada (B4); snackbar com rótulo de fechar no idioma da interface (B5) |
| landing-page e infra | `dev.fakeWaitlist`: no dev, só a lista de espera é falsa; a prévia de convite usa o serviço real (B2) |
| `@mfp/web-navigation`, `@mfp/ui` | `routes.goals.root(memberId?)`, `routes.workouts.root(memberId?)`; `SnackbarProvider` com `closeLabel` |
| Android e iOS | Nome editado aparece na hora (B4); B1 e B2 não existem nos apps |
| Catálogo de textos | `intro.legalParts` (web:shell) |

## Pendências deixadas

- Atalhos do dependente no Android e no iOS: destino e filtro, junto da leitura de `?member` nas telas do módulo 03 (ata, D2).
- Meta nutricional no web (módulo 02) para o atalho "Metas diárias de macros" (ata, D1).
- Rótulo "Fechar" fixo no design system Android e iOS.
- B6 em observação; B7 depende da PQ-062.

## Segunda rodada (B8 a B10)

- B8 (aceitar os termos precisava de dois cliques): o aceite espera a leitura alcançar, no web, Android e iOS.
- B9 (papel antigo depois de promover ou rebaixar): consultas da família sem frescor e papel de quem vê corrigido pela leitura mais nova (web).
- B10: "Sair da conta" no próprio perfil do dependente vinculado, nas três plataformas; sem "Excluir conta" nem "Sair da família" (RN-IDF-AUTH-010, RN-IDF-MEMBRO-007).
- Pendente do responsável: o texto "(PQ-051)" na tela de termos, que está no protótipo aprovado.

