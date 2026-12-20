# Thread "Redesenhar o Início com widgets e guias": estado em 2026-12-20 (congelamento)

Thread do MacBook Air (worktree `gifted-herschel-bf1996`). Começou com a limpeza de processos e worktrees do Air e seguiu com os itens INI-01 e INI-02 da primeira rodada de feedbacks (módulo 07, Início). Congelada em 2026-12-20 ~17:00 UTC a pedido do Guilherme (cota semanal a 95%).

Branch de trabalho: **`claude/project-thread-0jnzqe`** (commit `42263c3b0`, no GitHub, **sem PR**). Nada desta thread ficou só no Mac Air.

## Pedido do Guilherme (2026-12-20)

"Vamos iniciar os items no módulo de início baseado no PR 394." O Início vira um resumo com a visibilidade de todos os membros e da família: diário de alimentação, cardápio, treino, log de execuções de treino e objetivos. Widgets funcionais ligados aos dados das telas, em três formatos (retangular, quadrado e circular), com inspiração na arte da landing e no ícone do app. Estados vazio, em andamento e feito no dia, gamificação para incentivar o uso constante, e guias como o do PR 394 também para outras features.

## Feito

### Rodada r09 do 07 (proposta)

- Capacidade nova `painel-da-familia` (`CAP-INI-PAINEL`): RF-INI-PAINEL-001 a -010, regras RN-INI-PAINEL-001 a -012, fluxo FL-INI-PAINEL-01, uso via assistente UA-INI-PAINEL.
- RF-INI-PASSOS-004 (guia por módulo no Início, com abas Família, Alimentação e Saúde, no padrão SetupGuide do PR 394) e RN-INI-PASSOS-004/-005.
- Componente novo **Widget** (`05-design/design-system/componentes/3-aprovado/Widget/`, classes `mfp-widget*` em `mfp-components.css`, com prévia clara e escura).
- Tela nova **InicioPainel** (`05-design/telas/3-aprovado/inicio/InicioPainel/`), com 10 estados (`vazio`, `guiaAlimentacao`, `guiaSaude`, `andamento`, `treinoEmAndamento`, `feito`, `sequenciaZerada`, `erroSaude`, `semConexao`, `carregando`) e os 4 tamanhos de tela.
- Perguntas INI-P-12 a INI-P-17 (PQ-415 a PQ-420).
- Às 13:01 UTC o Guilherme aprovou a direção e pediu três ajustes.

### Rodada r10 do 07 (aprovada)

- Ajustes pedidos na r09:
  - O EnergySummaryCompact de quem está usando é o **primeiro item** (RF-INI-PAINEL-011, RN-INI-PAINEL-013).
  - A ordem é: **hoje** (Diário da família, Cardápio de hoje, Treino de hoje), depois **gamificação** (Dia completo, Sequência), depois **resumos da semana** (Cardápio da semana, Semana de treinos, Objetivos).
  - Widget novo **Cardápio da semana** (RF-INI-PAINEL-012, RN-INI-PAINEL-014).
- Leituras da thread, aceitas na aprovação:
  - O Treino de hoje passou a retangular.
  - Widget circular "Dia completo" (RF-INI-PAINEL-007 C03).
  - Objetivos ficam no grupo da semana.
- **Aprovação:** Guilherme, 13:09 UTC ("r10 aprovado"). O `decisoes.json` foi montado a partir dessa mensagem, com 38 itens aprovados, e propagado.
  - Widget e InicioPainel foram para `3-aprovado`.
  - O módulo 07 e as capacidades `painel-da-familia` e `primeiros-passos` estão aprovados.
  - As perguntas INI-P-12 a -17 foram registradas como decididas, com a forma `(decidido em 2026-12-20, INI-P-NN)`, que a auditoria aceita.
- Auditoria do 07 depois do registro: **27/27 RFs prontos**. Resta uma tela a atualizar, a antiga `Inicio` × RF-INI-RESUMO-003. Ela sai quando o painel estiver nas três plataformas.
- Log: `09-memoria-multi-sessao/logs/2026-12-20-rodada-r10-inicio-painel.md` (na branch da thread).
- O artefato da rodada no claude.ai, privado do Guilherme: https://claude.ai/artifact/5HnHWJH4XmSWdSY9cSo8pv

### Backlog (`08-governanca/backlog/README.md`, na branch da thread)

- **BL-INI-AVISO-01** (pedido do Guilherme às 13:09 UTC): avisos de atividade da família no Início.
  - Quando um membro toma uma ação, os demais veem um banner dispensável dizendo o que foi feito: cardápio gerado, receita nova, treino atualizado, plano de treino atualizado etc.
  - A definir na rodada própria, depois do painel: lista de eventos, quem recebe, agrupamento e duração, relação com a pilha de avisos (`RN-INI-RESUMO-002`, BannerStack) e notificação do sistema.
- **BL-INI-WIDGET-SO-01**: widgets na tela inicial do Android e do iOS. Fica fora desta versão (PQ-420).
- EP-25 ganhou as linhas do painel e do BL-INI-AVISO-01.

### Limpeza do Air (antes do Início)

Mataram-se 31 webpack órfãos e 2 http.server, e 13 worktrees foram removidas. Os `_local/`, `relatorios-standalone/` e `99-temp/` delas estão em `/Users/jessicatitschkoski/projects/my-family-pal-arquivo/worktrees-2026-12-20b/`. Esse arquivo está **só no Air** e é material de relatório que pode ser gerado de novo.

## Em andamento

Nada em código. O desenvolvimento do painel ainda não começou: a thread ia começar pelo web quando o congelamento chegou.

## Próximos passos para fechar INI-01 e INI-02

1. Abrir o PR da branch `claude/project-thread-0jnzqe`, que tem só documentos (requisitos, design aprovado, rodadas r09/r10, rastreabilidade, backlog e log), e mergear. Trazer a main antes (merge, não rebase).
2. Rodar o pacote de implementação (`pronto` do 07) e definir os contratos. Decidir se o painel usa as consultas dos módulos donos (`QRY-GetFoodDiary`, `QRY-GetMemberMacroTargets`, `QRY-GetWeeklyMenu`, `QRY-GetWorkoutPlan`, `QRY-GetActiveWorkoutSession`, `QRY-GetWorkoutSessionSummary`, `QRY-ListGoals`, `QRY-GetProgressHistory`, `QRY-ListFamilyMembers`) ou uma consulta agregada nova (ver a nota na matriz `06-qualidade/rastreabilidade/README.md`, seção do painel). O recorde da sequência precisa de um lugar para ficar (RN-INI-PAINEL-009).
3. Implementar por capacidade, em PRs de até ~1.500 linhas:
   - componente Widget nos 3 apps;
   - painel no web;
   - Android e iPhone, com a vez do build combinada com o coordenador;
   - guia por módulo (RF-INI-PASSOS-004) reutilizando o SetupGuide do PR 394.
   Textos novos entram no catálogo a partir do protótipo aprovado.
4. Testes por camada como nas tabelas "Casos de teste" de cada RF, capturas, aderência ao protótipo (95%) e portão G0. Fechar com a jornada E2E feita pela própria thread (DEC-673).
5. Tirar a tela antiga `Inicio` quando o painel estiver nas três plataformas.
6. Depois do painel: rodada do 07 para o BL-INI-AVISO-01. Os guias de primeiro uso dentro de Diário, Treinos, Objetivos e Família (INI-P-16) vão para as rodadas dos módulos 01, 02 e 03.

Faixa de decisões do 07: DEC-310 a 329, próxima livre **DEC-315** (confira com grep na main antes de usar). Ferramentas de revisão rodam com `/opt/homebrew/bin/python3.14` no Air (o `python3` do sistema é 3.9).

## Branches enviadas ao GitHub no congelamento (passo 2 do coordenador)

Nenhuma tem PR. Nada foi apagado no Air.

| Worktree no Air | Branch | Estado | O que contém |
|---|---|---|---|
| `gifted-herschel-bf1996` | `claude/project-thread-0jnzqe` | já estava no origin (`42263c3b0`) | esta thread: requisitos, design e rodadas r09/r10 do Início, backlog |
| `festive-galileo-b8d231` | `local/adr-0078-ios` | **enviada agora** (`9b548288a`) | 1 commit do iPhone do ADR-0078: versões da saúde nas leituras, a começar pelo fim do treino, e quem aceitou um convite (DEC-901). O mesmo commit já está em `claude/project-thread-iudonp` |
| `jornada-05` | `local/jornadas-web-caixa` | **enviada agora** (`7a26aa886`) | 2 commits das jornadas web caixa-preta: marcar a caixa de exercício novo pelo rótulo nas jornadas 05 e 06, e a jornada 06 passada à thread do treino (`codigo/e2e-web/support/journey.mjs` e mais um arquivo) |
| `foods-familia-nova` | `claude/web-foods-family-context-54987` | já estava no origin (`f29a95607`) | 2 commits de 2026-12-17: o web pede de novo o contexto da família quando falta em alimentos, cardápio e receitas, e as capturas e a comparação de design do 02 |
| `som-descanso` | `claude/modulo-03-som-descanso` | já estava no origin (`abe36a290`) | 10 commits de 2026-12-19: som do fim do descanso (RF-SAU-EXECUCAO-014) nas 3 plataformas, rodadas r29/r30/r31, capturas. Sobram só 3 pastas `_local/` com as versões standalone das rodadas r29/r30/r31, que podem ser geradas de novo a partir do `revisao.html` versionado |
| `div217-serie-padrao` | `claude/modulo-03-div217-serie-padrao` | já estava no origin (`1375a65b2`) | 1 commit de 2026-12-18: no iPhone, o exercício novo do treino começa com 3 séries de 12 (DIV-217) |

Varredura das branches `local/*` do clone com `git cherry` contra `origin/main`: ver a seção seguinte, preenchida depois que as outras threads terminarem.

## Varredura das branches locais do clone do Air (2026-12-20 ~17:00 UTC)

Rodei `git cherry origin/main <branch>` em todas as branches locais do clone `/Users/jessicatitschkoski/projects/my-family-pal`, depois que as outras threads terminaram. Das 23 com commit fora da main, 15 já estavam no origin com o mesmo SHA, ou atrás dele. Nenhuma estava à frente ou divergente. As 8 abaixo só existiam no Air e foram **enviadas agora**. Nada foi apagado.

| Branch | SHA | Commits fora da main | Último commit fora da main |
|---|---|---|---|
| `claude/alimentos-pt-br-e2e-sem-conexao` | `4862ac253` | 13 | 2026-12-18: o diário de alimentação fica só leitura sem conexão no web, Android e iPhone (RN-ALI-DIARIO-019) |
| `claude/modulo-03-etapa-b-web` | `f12d8c5dc` | 16 | 2026-12-16: regera as specs do 03 depois de ligar os testes do web |
| `claude/modulo-03-prontidao` | `31483d5c2` | 10 | 2026-12-16: registra a r25 do 03 e carimba o pacote do módulo |
| `local/convite-releitura` | `8f1d7282d` | 1 | 2026-12-16: WIP de reler o convite (local) |
| `local/ensaio-mfpchip` | `729402fe9` | 4 | 2026-12-16: ensaio das telas do 03 com o chip original (só evidência) |
| `local/jornada-07-para-treino` | `563d79923` | 1 | 2026-12-17: marcar a caixa de exercício novo pelo rótulo nas jornadas web 05 a 07 |
| `local/sobre-web-e2e` | `f941878fe` | 2 | 2026-12-16: reler um convite no Android e no iOS enquanto ainda pode não estar projetado |
| `open-items-relatorio` | `83cb8a936` | 4 | 2026-12-20: consolidação dos itens em aberto no congelamento (branch local do relatório do coordenador) |

Várias delas são provavelmente trabalho já entregue por outro caminho, porque o `git cherry` só reconhece commits com o mesmo patch. Quem retomar confere com `git diff origin/main...<branch>` antes de reaproveitar.
