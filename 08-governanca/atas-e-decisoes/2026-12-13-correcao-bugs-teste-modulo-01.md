---
id: ATA-2026-12-13-CORRECAO-BUGS-TESTE-MODULO-01
status: registro
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia, 01-requisitos-funcionais/00-compartilhado/capacidades/navegacao-principal, 03-arquitetura/01-sistema/02-decisoes-adr/0023-convites-por-link-universal-e-deferred-deep-link.md]
afeta: [web-app, landing-page, app-android, app-ios, infra, ui-web]
atualizado: 2026-12-13
---

# Correção dos bugs do teste manual do módulo 01 (web-app de dev)

O teste manual de 2026-12-13 no web-app de dev, com a conta do responsável, achou sete bugs (B1 a B7). O relatório tem dados pessoais e ficou fora do git (`99-temp/testes-manuais/2026-12-13-modulo-01-web-dev.html` na worktree do teste). Esta ata registra o que foi corrigido, o que ficou para depois e as escolhas feitas sem o responsável, que pediu para seguir e documentar ([prompt](../../98-prompt/2026-12-13-004-corrigir-bugs-teste-modulo-01.md)). Branch `claude/project-thread-k777pc`.

## Corrigido

| Bug | Causa | Correção | Teste |
|---|---|---|---|
| B1 · Família leva ao Início depois do login | `useDestinationMemory` (`AppLayout.tsx`) guardava `/account/start` como último lugar de Família, porque `account` é montado em Família | Caminhos de entrada (`isBarePath`) nunca são memorizados | `navegacao-principal.test.tsx`, RF-APP-NAV-003 C01 |
| B2 · link `/invite/{token}` sempre indisponível no dev | A landing de dev tinha `dev.fakeAdapters`, que deixava a prévia do convite falsa além da lista de espera | Flag nova `dev.fakeWaitlist` (só a lista de espera falsa, que ainda não tem serviço); `env.ts` usa ela fora de prod. `dev.fakeAdapters` continua sendo "tudo falso", para o local | `landing-page/tests/runtime-adapters.test.ts` |
| B3 · atalhos do perfil do dependente | `<a href="/app/...">` comum recarregava a página (e o refresh token só fica em memória, B7); nenhum levava o dependente | `Link` do router; contratos `routes.goals.root(memberId)` e `routes.workouts.root(memberId)` com `?member=<id>` | `rf-idf-membro.test.tsx`, RF-IDF-MEMBRO-002 C01 |
| B4 · nome próprio editado não aparece | O comando responde antes de a projeção alcançar; a recarga imediata trazia o nome antigo, e "Atualizar" da lista não recarrega o perfil | O nome novo é gravado no cache (perfil e lista) assim que o comando responde; a releitura vem só depois de 3 s. Mesma correção no Android (`MemberViewModel`) e no iOS (`MemberModel`) | web `rf-idf-membro.test.tsx`; Android `FamilyAndMembersTest`; iOS `FamilyTests`, todos RF-IDF-MEMBRO-009 C01 |
| B5 · textos pt-BR na interface en-US | Frase de termos fixa em `auth-pages.tsx`; rótulo "Fechar" padrão do snackbar de `@mfp/ui` | Texto novo `intro.legalParts` no catálogo (web:shell), nos dois idiomas; `SnackbarProvider` recebe `closeLabel` e o módulo família passa `common.close` | `app-shell.test.tsx` (en-US); `ui-web/tests/app-components.test.tsx` |

## Escolhas feitas sem o responsável (a confirmar)

| # | Escolha | Por quê | Como desfazer |
|---|---|---|---|
| D1 | "Metas diárias de macros" abre Objetivos filtrado pelo dependente, como antes, até a tela Meta nutricional existir no web | A tela aprovada (`MetaNutricional`, módulo 02) ainda não foi implementada em nenhuma plataforma; apontar para uma rota que não existe mostraria "página não encontrada" | Quando o módulo 02 implementar a meta nutricional, criar o contrato de rota dela com `memberId` e trocar o atalho |
| D2 | O filtro do dependente vai na URL (`?member=<id>`), e as telas de destino ainda não o leem | Objetivos e Treinos são do módulo 03, em implementação noutra thread; o contrato de rota é a parte que cabe aqui | A thread do módulo 03 lê `member` da URL nas telas de Objetivos e Treinos |
| D3 | A flag da landing virou duas (`dev.fakeAdapters` e `dev.fakeWaitlist`) em vez de ligar o serviço real também no local | O local não tem o serviço de identidade obrigatoriamente no ar; o dev tem | Remover `dev.fakeWaitlist` quando o serviço de lista de espera existir |

## Conferido em Android e iOS

- **B1:** não acontece. Os dois guardam as telas de entrada numa pilha à parte (`MfpNavState.entry` no Android, `AppRouter.entry` no iOS).
- **B2:** não se aplica. Os apps abrem `/invite/{token}` pelo App Link ou Universal Link, sem passar pela landing.
- **B3:** em parte. Os atalhos navegam dentro do app (sem recarga), mas têm o mesmo destino errado e não levam o dependente (`MemberScreen.kt`, `MemberView.swift`). Não foi corrigido aqui: as rotas tipadas `MfpRoute.Goals`/`Route.goals` não têm parâmetro, e mudá-las mexe no contrato que a thread do módulo 03 está usando. Fica para a thread do módulo 03, junto de D2.
- **B4:** existia nos dois (recarga logo depois do comando). Corrigido.
- **B5:** o rótulo de fechar do snackbar e da folha também é "Fechar" fixo no design system (`MfpFeedback.kt`, `Feedback.swift`). Não foi corrigido aqui porque o design system não é destino do catálogo de textos; precisa de um parâmetro de rótulo passado pelas features. Registrado como pendência.

## Fora desta correção

- **B6** (banner de cookies voltou uma vez depois do login): visto uma vez só, sem reprodução; fica em observação.
- **B7** (recarregar a página exige novo login): comportamento documentado, depende da PQ-062 (token handler com cookie HttpOnly).
- O retorno do teste dos fluxos que precisam de uma segunda conta Google continua pendente na thread do teste.
