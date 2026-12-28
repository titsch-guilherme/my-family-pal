---
id: MEM-RESUMO
status: ativo
deriva_de: [09-memoria-multi-sessao/logs, 08-governanca/ways-of-working.md, 08-governanca/decisoes-vigentes.md, 08-governanca/atas-e-decisoes/2026-12-07-iteracao-06.md, 08-governanca/atas-e-decisoes/2026-12-07-revisao-do-responsavel.md]
afeta: []
atualizado: 2026-12-24
---

# Resumo do estado do projeto

Leitura obrigatória no início de cada sessão (ver `09-memoria-multi-sessao/README.md`). Este resumo aponta para as fontes; em caso de conflito, valem os documentos de `00`–`08`.

## Onde estamos (2026-12-20)

- **Fase:** produto em construção e já no ar. Dev (`dev.my-family-pal.com`) recebe deploy automático a cada merge na `main` que muda o que vai para a AWS; prod (`my-family-pal.com`) tem a landing, a lista de espera e o web-app, com deploy manual só com o "sim" do responsável. Os apps Android e iOS de dev e de prod vão pelo Firebase App Distribution (PR 192, DEC-455). Contas AWS da ADR-0001, IaC da organização e das plataformas, Cognito real (Google e, atrás de flag, e-mail e senha) e observabilidade estão implantados.
- **Módulos:** 00 (base e navegação), 01 (identidade e família), 02 (alimentação), 03 (saúde e exercícios), 06 (landing) e 07 (Início) têm código no serviço, no web, no Android e no iOS. O 02 está em prod no web desde o PR 328 (DEC-344) e aparece no Android de prod a partir da DEC-2010; no iPhone de prod, a partir da DEC-2560. O 04 (assistente) tem os requisitos aprovados, e o código começou em 2026-12-23 pelo serviço `api-agente` (início e histórico, sem deploy); no web, o esqueleto fica escondido no web de dev (PR 174). O 05 (backoffice) tem os requisitos aprovados (PR 71) e só a base do `web-admin-app`: login, API de gestão e servidor MCP ainda não têm código; a implementação começou em 2026-12-23 ([log](logs/2026-12-23-backoffice-implementacao.md)). O 07 teve o painel de widgets aprovado na r10 em 20/12, ainda sem PR (veja "Abertos").
- **Módulo 08 (tarefas e calendário):** requisitos, ADR-0086 a ADR-0090, 11 RNFs, telas (r04 e r05) e 72 contratos prontos em 2026-12-24, sem código ([log](logs/2026-12-24-modulo-de-tarefas-e-calendario.md)). Faltam os textos no catálogo, os destinos na navegação (00) e o widget no Início (07).
- **Módulo 09 (onboarding):** requisitos, ADR-0091 e protótipo animado aprovados em 2026-12-24 (rodada r01, DEC-1373); sem código ([log](logs/2026-12-24-modulo-de-onboarding.md)).
- **Semana de 14 a 20/12:** cerca de 300 PRs mergeados. Os temas estão em "O que mudou na semana" abaixo.
- **Congelamento de 2026-12-20:** a pedido do responsável (cota semanal a 95%), as threads pararam por volta das 17 h UTC. Todo o código com commit fora da `main` foi para o GitHub. O estado de cada thread está na branch `claude/open-items-2026-12-20`, em `09-memoria-multi-sessao/open-items-2026-12-20/`, com um arquivo por thread e o índice `00-indice-rodada-de-feedbacks.md`. **Comece por ele ao retomar.**
- **Onde roda (DEC-792):** requisitos, backend, serviços, apps React e todo code review rodam na nuvem do Claude; Android e iOS, no Mac, principalmente o MacBook Air (`/Users/jessicatitschkoski/projects/my-family-pal`; o MacBook Pro continua em `/Users/gcastro/projects/my-family-pal`). No Mac, cada thread usa uma worktree em `.claude/worktrees/<nome>` do clone da máquina, e cada máquina tem um emulador e dois simuladores, mais um telefone Android no Air, com a vez dada pelo coordenador (`DEC-2381`).
- **Em implementação (2026-12-24):** exercícios por tempo com cronômetro ou contagem regressiva (r35 do módulo 03): requisito e catálogo na `main` (PR 493); serviço e web no PR 516, com o portão sem bloqueio; faltam Android, iOS e E2E ([log](logs/2026-12-24-exercicios-por-tempo.md)).

## O que mudou na semana (14 a 20/12)

- **Processo (`08-governanca/ways-of-working.md`, aprovado em 17/12):** papéis do responsável, do coordenador e das threads, e o caminho do pedido ao `prod` (DEC-670 a DEC-673).
  - Revisão de PR numa thread nova com `/revisar-pr`, com o log dentro do PR (DEC-600). A revisão mergeia o que aprova sem pedir ok (DEC-601, DEC-791).
  - Fila de entrada na `main`, capturas só no fim e PR de até ~1.500 linhas de código de produto (DEC-730 a DEC-732, PR 299). Desde 26/12, a fila é uma por área (DEC-2250, no lugar da DEC-730). Limpeza de worktrees (DEC-780).
  - Faixa de números (DEC, ADR, PQ, DIV, rodada) pedida ao coordenador por thread (DEC-672).
  - Decisões perenes e temporárias, com arquivo morto e o índice gerado [`08-governanca/decisoes-vigentes.md`](../08-governanca/decisoes-vigentes.md) (PR 239). Hoje são 241 perenes, 54 temporárias abertas e 78 ADRs.
- **Portões:** ADR-0077 (dois portões, PRs 249 e 261) e ADR-0081 (por capacidade, PR 272). O G0 roda uma vez por PR (`gate --base origin/main`) e cobra os RFs que o PR toca. O portão de qualidade roda por capacidade com `--fechamento` e exige as jornadas E2E passando contra dev (DEC-660 a DEC-663, PRs 289 a 292).
- **E2E caixa preta (ADR-0066):** jornadas Playwright e Maestro contra dev, sem mock, nos módulos 00, 01, 02, 03, 06 e 07 (PRs 106 a 146, 286, 295, 297, 300 a 364). Quem implementa escreve a jornada, e a feature só conta como implementada com ela (DEC-673). A thread do E2E cuida só do passivo anterior a essa regra. Os fluxos mock do Maestro que outra camada já cobre saíram (PRs 214 e 270).
- **Casos de teste nos requisitos:** cada RF tem a tabela de casos com a camada de cada cenário, cobrada na prontidão (PRs 96 a 105).
- **Code review cr01 (14/12):** 133 achados. A maior parte foi corrigida nos PRs 153 a 198 (identidade, landing, infra, alimentação, apps).
- **Login por e-mail e senha (ADR-0071, DEC-350):** atrás de flag. Pool e triggers do Cognito, comandos do serviço, telas da r26 e o web pelo token handler (PRs 123 a 170). Correção do Google que voltava barrado em prod (PR 223).
- **Base e design system (módulo 00):**
  - esqueleto na primeira carga e o item salvo na lista ao voltar (lote 1, PRs 228 a 236);
  - teclado e folhas nas três plataformas (PRs 256, 265, 285 e 266);
  - tema escuro mais claro (ADR-0079, PR 257);
  - logo de quatro blocos sem o "F" (ADR-0080, PRs 259 e 365);
  - ordem da navegação mantida depois de salvar (PRs 366 e 371).
- **ADR-0078 (ler a própria escrita pela versão do agregado):** a família nas três plataformas (PRs 377 a 382 e 396). Na saúde: serviço, web e Android (PRs 385, 389 a 392 e 397, DEC-900 a DEC-902). Faltam o iPhone da saúde e depois a alimentação.
- **Identidade e família (01):** Preferências com idioma, unidades e zona de perigo (ADR-0082, r27 e r28, PRs 311, 334, 354 e 355). Também convite vencido (PRs 267 e 276), aviso a quem é removido (PRs 314 e 347) e nome da família na mensagem do convite (DEC-721, PR 350).
- **Alimentação (02):**
  - módulo integrado sem G0 (PR 67, DEC-330); Receitas e Cardápio por capacidade (PRs 133 e 135);
  - catálogo USDA de 8.157 alimentos carregado no deploy (ADR-0074, PR 229) e busca por relevância (ADR-0075, PR 241);
  - meta sugerida (PRs 343, 345 e 352) e alimentação em prod no web (PR 328);
  - rodadas r18 e r19 da primeira rodada de feedbacks (PRs 369 e 374);
  - guia do cardápio e Diário primeiro nas três plataformas (PRs 372, 373 e 394);
  - "Comi o planejado" e "Trocar" no web (PR 388) e unidades no web (PRs 395 e 398).
- **Saúde e exercícios (03):**
  - catálogo de exercícios: 842 revisados em pt-BR (PR 245), busca por relevância (ADR-0076, PRs 243 e 244) e 1.414 exercícios com o CSV e o "por lado" (PR 356, DEC-646);
  - etapa A da execução (defeitos), nos PRs 251 e 255;
  - etapa B da execução no serviço, no web e no Android (PRs 262 a 264, 282, 284 e 293);
  - unidades no treino (PR 375);
  - r31 da tela de treinos (PR 381), arrastar no iPhone (PR 383) e serviço dos planos de treino (PR 386).
- **Infra e custo:** alarmes agregados por conta (ADR-0073, PR 221: de 451 para 24 métricas). Controles de plataforma do assistente (ADR-0072, PR 220). A cota de Lambda é de 400 em dev e em prod. Projetor da alimentação corrigido (PR 238).
- **Primeira rodada de feedbacks (16/12, DEC-522 a DEC-528):** 69 itens repartidos em threads por módulo. No congelamento: 21 na `main`, 26 em parte, 17 só com requisitos aprovados, 1 sem causa confirmada (PLT-06), 1 sem começar (TRE-03) e 3 no backlog. Relatório versionado em `08-governanca/backlog/revisoes/2026-12-20-progresso-da-primeira-rodada/`.

## Abertos no congelamento

Detalhe e próximo passo de cada um no arquivo da thread dona, na branch `claude/open-items-2026-12-20`.

| O quê | Onde | Thread dona | Próximo passo |
|---|---|---|---|
| Etapa B da execução no iPhone, mais a carga em lb (DEC-652) | PR 384 (rascunho), `claude/modulo-03-etapa-b-ios` | Terminar a execução de treino | Rodar de novo as suítes de aparelho, capturas, E2E, portão e merge |
| Som do fim do descanso (PLT-03, RF-SAU-EXECUCAO-014) | `claude/modulo-03-som-descanso`, sem PR | Terminar a execução de treino | Depois do 384: trazer a `main`, portão e PR |
| Série padrão de 3 × 12 no iPhone (DIV-217) | `claude/modulo-03-div217-serie-padrao`, sem PR | Terminar a execução de treino | Depois do 384 |
| Telas da r31 (TRE-02, 04 a 14, EXR-01 e 02) | Requisitos na `main` (PR 381), serviço no PR 386 | Ajustar a tela de treinos | Implementar por capacidade no web, Android e iPhone, com E2E |
| Prova do `RF-SAU-TREINO-007` (DEC-316): registro rápido, C04 a C06 | Não construído nos apps; o serviço ainda não recusa data de mais de 30 dias atrás; textos fora do catálogo | Ajustar a tela de treinos | Construir com as telas da r31 (TRE-02), com teste e E2E nas três plataformas; depois rodar C01 a C03 de novo e `validacao.py revalidar` |
| Prova do `RF-SAU-EXECUCAO-008` no iPhone (DEC-316) | C06 "Voltar depois de salvar" sem teste; C01 a C05 a rodar de novo | Terminar a execução de treino | Incluir no PR 384; por causa do `Card`, web e Android também rodam as telas de novo |
| Prova do `RF-SAU-OBJETIVO-003` (DEC-316) | Serviço e web passaram em 2026-12-22, sem registro; Android e iPhone a rodar | Sem thread | Rodar Android e iPhone e registrar com `validacao.py revalidar` |
| ADR-0078 no iPhone da saúde | `claude/project-thread-iudonp` (commit `9b548288a`) | ADR-0078 na saúde e na alimentação | Suítes do iOS, E2E e PR; depois a alimentação (DEC-901) |
| Nomes dos alimentos em pt-BR (CAR-02) | PR 315 (rascunho); visual do Android em `claude/visual-02-android-u09xzi` | Atender os feedbacks da alimentação | Terminar o visual do Android, portão e merge |
| Alimentação nos apps: Trocar, Comi o planejado, unidades e meta sugerida | Web na `main` | Atender os feedbacks da alimentação | Android e iPhone |
| ALI-02, ALI-04 e ALI-06, e receitas do app (CAR-04) | Requisitos r18 e r19 na `main` | Atender os feedbacks da alimentação | Código. A planilha do CAR-04 não está no repositório e vai ser pedida de novo |
| Início em widgets e guia por módulo (INI-01, INI-02) | r11 aprovada (DEC-315) e serviço da alimentação com versões (PR 412) na `main`; DIV-210 corrigida e provada no app publicado (PRs 413 e 422) | Redesenhar o Início em widgets | "De quem são" sem o dependente recém-criado, achado na jornada web 00/01; depois as consultas de Saúde e de Alimentação do Início e o painel no web |
| Esqueleto nas telas que faltam (DAD-01) | Base na `main` (PR 256) | Cada módulo | Aplicar ao mexer em cada tela |

**Números livres no congelamento:** ADR-0085 (o 0083 foi recusado e o 0084 está em uso). A DEC mais alta na `main` é a DEC-932, mas as faixas são por thread; peça a sua ao coordenador (DEC-672). PQ até PQ-414 na `main` (a r10 do 07 usa PQ-415 a PQ-420 na branch dela).

**Faixa reservada em 2026-12-22 (MCP para membros, módulo 04):** ADR-0084, DEC-940 a DEC-949, PQ-421 a PQ-425 e a rodada r08 do 04. O ADR-0083 foi recusado (DEC-933) e não se reaproveita.

**Faixa reservada em 2026-12-22 (Início em widgets, módulo 07):** DEC-315 a DEC-329 (usadas até a DEC-318), PQ-426 a PQ-435 (usadas até PQ-434), DIV-370 a DIV-379 (usadas até a DIV-373) e a rodada r11 do 07.

## Decisões vigentes do responsável

O índice completo de DECs e ADRs está em [`08-governanca/decisoes-vigentes.md`](../08-governanca/decisoes-vigentes.md). A tabela abaixo guarda só as decisões de produto e de base.

| Tema | Decisão | Desde |
|---|---|---|
| Produto | Hub centralizador das atividades administrativas da casa; AI Native | it. 01, ampliado na 05 |
| Clientes | Android Kotlin (minSdk 30), iOS Swift (iOS 26), web-app React, backoffice React, landing React | it. 02 e 05 |
| Back-end | Microsserviços CQRS + `api-agente` isolada, que age com as capacidades do usuário | it. 02 e 05 |
| Entrada | Login Google (via Cognito); convite por link no share nativo do OS; dependente como perfil gerenciado. E-mail e senha atrás de flag (ADR-0071, DEC-350) | it. 04 e 05; 2026-12-14 |
| Domínio | `my-family-pal.com`: `/` landing, `/app`, `/api`, `/agent`, `admin.`; dev em `dev.my-family-pal.com` | it. 05 |
| Nuvem | AWS multi-conta, serverless, custo ~0 sem uso | it. 05 |
| Repositório | Docs em `00`–`09`; código em `codigo/` | it. 05 |
| Mobile | Multi-modular em dois eixos: módulos técnicos `core` e módulos de domínio `feature`. Android: Kotlin 2.5, Jetpack Compose, Coroutines. iOS: Swift 6.4.3, SwiftUI, Swift Concurrency | it. 06 |
| Frontends web | Node v26.14.0, React 19.3.1, arquitetura hexagonal; `web-app` em microfrontends (webpack + Module Federation) com quebra similar à do mobile | it. 06 |
| Microsserviços | Node v26.14.0 + Fastify 5.12.8, hexagonais, com template de serviço | it. 06 |
| Mercado e idiomas | EUA primário, Brasil secundário; famílias com crianças que pedem gestão ativa; en-US e pt-BR desde o início; idioma e unidades escolhidos pelo membro nas Preferências, com SI no armazenamento (ADR-0082); catálogo de alimentos dos EUA primeiro | it. 07; 2026-12-18 |
| Região e custos | `us-east-1` (inclusive inferência do LLM por enquanto); Budgets `dev` US$ 20 e `prod` US$ 50; custos fixos inevitáveis aceitos; LLM US$ 1 (meta) e US$ 3 (teto) por família/mês; dashboard de custos; alarmes agregados por conta (ADR-0073) | it. 07; 2026-12-14 |
| Identidade e acesso | Cognito managed login aceito; plano Essentials; `dev` só com contas Google convidadas | it. 07 |
| Família | Convite 7 dias e uso único; uma família por conta; só administradores convidam; qualquer adulto gerencia os dependentes (DIV-012); adultos veem e editam tudo uns dos outros; zona de perigo no perfil com "Sair da família" e "Excluir conta" | it. 07; 2026-12-18 |
| Assistente | Confirmação só por botão (5 min); lote > 5 com lista; exclusão em massa só pela interface; histórico por usuário, 90 dias; qualidade por telemetria (ADR-0053); controles de plataforma (ADR-0072) | it. 07; 2026-12-14 |
| Qualidade | Nenhum mock na AWS (ADR-0067); E2E caixa preta contra dev (ADR-0066), escrito por quem implementa (DEC-673); portões por PR e por capacidade (ADR-0077, ADR-0081); aderência mínima de 95% ao protótipo (DEC-008) | 2026-12-13 a 2026-12-17 |
| Cores do design system | Ações primárias em abeto (rosé virou acento afetivo `accent-*`); sucesso em sálvia; marca sálvia escura; latão só atenção; cereja só erro; tema escuro mais claro (ADR-0079) | it. 08; 2026-12-17 |
| Logotipo e ícone | Símbolo de quatro blocos, sem letra (sálvia, rosé, abeto e nogueira), sem quadrado atrás, com cores por tema (ADR-0080, DEC-574, DEC-633, DEC-637); arquivos em `05-design/marca/logotipo`. O "F na bola rosé" (it. 10) está em `05-design/marca/_arquivo` | 2026-12-17 |
| Módulo 01 (r01) | "Dependente" (`Dependent`) no lugar de "Menor"; ação primária no ActionDock fixo no rodapé; toda tela em quatro tamanhos (celular, foldable, tablet, web); dependente com conta altera as próprias metas, objetivos e treinos | it. 14 |
| Licença do repositório | Proprietária, todos os direitos reservados: repositório público só para consulta; `LICENSE` bilíngue e `"license": "UNLICENSED"` nos `package.json` | it. 20 |
| Módulo 03 (r01) | Plano semanal ou por estrutura (ciclo de treinos e folgas); progresso sem objetivo permitido; planos sugeridos pela IA são requisito do assistente; superset descansa no fim com a soma; Enter e check registram a série; som de três pulsos num canal separado da música; catálogo de exercícios definido nos requisitos (`_artefatos`) | it. 23 |
| Leitura da própria escrita | O comando devolve a versão do agregado e a consulta espera por ela (`minVersion` no item, `versions` na lista); vale para a família, a saúde e depois a alimentação (ADR-0078, DEC-900 a DEC-902) | 2026-12-19 |

## Propostas aguardando aprovação

- **RNF dos controles do assistente:** RNF-AGENTE-SEG-016 a -019 continuam `proposto` (o ADR-0072 e os RFs foram aprovados em 2026-12-14).
- **Decisões delegadas da observabilidade (it. 39):** 16 escolhas em [`2026-12-13-implementacao-observabilidade.md`](../08-governanca/atas-e-decisoes/2026-12-13-implementacao-observabilidade.md), aguardando confirmação.
- **Revisão dos pedidos do backlog:** a rodada de 2026-12-14 (78 itens, PR 116) aguarda o `decisoes.json`.
- **Adiados com gatilho:** ADR-0024 (provedor de LLM) e outros itens em `decisoes-adiadas.md`.

## Pendências abertas

- **Primeira rodada de feedbacks:** o que falta de cada um dos 69 itens está no índice da branch `claude/open-items-2026-12-20` (veja "Abertos no congelamento").
- **Perguntas ao responsável:** [`08-governanca/backlog/perguntas-em-aberto.md`](../08-governanca/backlog/perguntas-em-aberto.md), até a PQ-414. Agrupadas por fase em `decisoes-adiadas.md` §3.
- **Decisões adiadas:** `09-memoria-multi-sessao/decisoes-adiadas.md`. **Confira os gatilhos antes de começar qualquer componente, épico ou fase.**
- **Prod:** o próximo `deploy-prod` (só com o "sim" do responsável) leva o que entrou na `main` desde o último. Nele, registrar a validação em prod da carga no deploy (CAR-01).
- **Backlog no congelamento:** cópia dos dados de uma família de prod para dev (DAD-05, PR 247), alimento pela foto do rótulo (ALI-05, espera o assistente) e saúde mental (MEN-01, espera decisão do responsável).
- **Assistente (04):** requisitos aprovados; código iniciado no serviço ([log](logs/2026-12-23-modulo-do-assistente.md)). A `api-agente` tem cronograma próprio.
- **Riscos:** `08-governanca/riscos/README.md`.
- **Pesquisas:** PoC do AgentCore e validação de hipóteses (`08-governanca/pesquisas`).

## Índice de iterações

Fica em [`indice-de-logs.md`](indice-de-logs.md), gerado a partir do `resumo` de cada arquivo de `logs/` e fora do git (`DEC-1360`). Não acrescente linha aqui: escreva o `resumo` no seu log. Para gerar: `python3 -I 07-devops/ci-cd/_ferramentas/gerar_indices.py`.
