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
- **Módulos:** 00 (base e navegação), 01 (identidade e família), 02 (alimentação), 03 (saúde e exercícios), 06 (landing) e 07 (Início) têm código no serviço, no web, no Android e no iOS. O 02 está em prod no web desde o PR 328 (DEC-344). O 04 (assistente) tem os requisitos aprovados, e o código começou em 2026-12-23 pelo serviço `api-agente` (início e histórico, sem deploy); no web, o esqueleto fica escondido no web de dev (PR 174). O 05 (backoffice) tem os requisitos aprovados (PR 71) e só a base do `web-admin-app`: login, API de gestão e servidor MCP ainda não têm código; a implementação começou em 2026-12-23 ([log](logs/2026-12-23-backoffice-implementacao.md)). O 07 teve o painel de widgets aprovado na r10 em 20/12, ainda sem PR (veja "Abertos").
- **Módulo 08 (tarefas e calendário):** requisitos, ADR-0086 a ADR-0090, 11 RNFs, telas (r04 e r05) e 72 contratos prontos em 2026-12-24, sem código ([log](logs/2026-12-24-modulo-de-tarefas-e-calendario.md)). Faltam os textos no catálogo, os destinos na navegação (00) e o widget no Início (07).
- **Módulo 09 (onboarding):** requisitos, ADR-0091 e protótipo animado aprovados em 2026-12-24 (rodada r01, DEC-1373); sem código ([log](logs/2026-12-24-modulo-de-onboarding.md)).
- **Semana de 14 a 20/12:** cerca de 300 PRs mergeados. Os temas estão em "O que mudou na semana" abaixo.
- **Congelamento de 2026-12-20:** a pedido do responsável (cota semanal a 95%), as threads pararam por volta das 17 h UTC. Todo o código com commit fora da `main` foi para o GitHub. O estado de cada thread está na branch `claude/open-items-2026-12-20`, em `09-memoria-multi-sessao/open-items-2026-12-20/`, com um arquivo por thread e o índice `00-indice-rodada-de-feedbacks.md`. **Comece por ele ao retomar.**
- **Onde roda (DEC-792):** requisitos, backend, serviços, apps React e todo code review rodam na nuvem do Claude; Android e iOS, no Mac, principalmente o MacBook Air (`/Users/jessicatitschkoski/projects/my-family-pal`; o MacBook Pro continua em `/Users/gcastro/projects/my-family-pal`). No Mac, cada thread usa uma worktree em `.claude/worktrees/<nome>` do clone da máquina, e há um emulador e um simulador por máquina, com revezamento.
- **Aprovado, sem código (2026-12-24):** rodada r35 do módulo 03, exercícios por tempo com cronômetro ou contagem regressiva; PR 493 entra depois do 443, com exceção (DEC-1326) ([log](logs/2026-12-24-exercicios-por-tempo.md)).

## O que mudou na semana (14 a 20/12)

- **Processo (`08-governanca/ways-of-working.md`, aprovado em 17/12):** papéis do responsável, do coordenador e das threads, e o caminho do pedido ao `prod` (DEC-670 a DEC-673).
  - Revisão de PR numa thread nova com `/revisar-pr`, com o log dentro do PR (DEC-600). A revisão mergeia o que aprova sem pedir ok (DEC-601, DEC-791).
  - Fila de entrada na `main`, capturas só no fim e PR de até ~1.500 linhas de código de produto (DEC-730 a DEC-732, PR 299). Limpeza de worktrees (DEC-780).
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

| # | Data | Tema | Log | Status |
|---|---|---|---|---|
| 01 | 2026-12-06 | Ideia do produto e protótipo inicial | [log](logs/2026-12-06-01-ideia-e-prototipo-inicial.md) | ativo |
| 02 | 2026-12-06 | Estrutura de pastas, AGENTS.md, visão inicial | [log](logs/2026-12-06-02-estrutura-de-pastas.md) | ativo |
| 03 | 2026-12-07 | Design system: paleta sálvia/rosé | [log](logs/2026-12-07-03-design-system-paleta.md) | ativo |
| 04 | 2026-12-07 | Protótipo de autenticação, convite e aceite | [log](logs/2026-12-07-04-auth-e-convite.md) | ativo |
| 05 | 2026-12-07 | Revisão geral: visão, domínio, AWS, design system, estrutura | [log](logs/2026-12-07-05-revisao-geral-visao-infra-design.md) | ativo |
| 06 | 2026-12-07 | Arquitetura modular dos apps, frontends, microsserviços e fundação de código | [log](logs/2026-12-07-06-arquitetura-apps-e-fundacao.md) | ativo |
| 07 | 2026-12-07 | Incorporação da revisão do responsável; decisões adiadas com gatilho | [log](logs/2026-12-07-07-incorporacao-da-revisao.md) | ativo |
| 08 | 2026-12-07 | Cor das ações primárias: de rosé para abeto | [log](logs/2026-12-07-08-cor-acoes-primarias.md) | ativo |
| 09 | 2026-12-08 | Etapas de aprovação do design (rascunho, em revisão, aprovado) | [log](logs/2026-12-08-09-etapas-de-aprovacao-do-design.md) | ativo |
| 10 | 2026-12-08 | Logotipo e ícone: "F na bola rosé" | [log](logs/2026-12-08-10-logotipo.md) | ativo |
| 11 | 2026-12-07 | Gestão do domínio com o GoDaddy CLI e skill | [log](logs/2026-12-07-11-godaddy-cli.md) | ativo |
| 12 | 2026-12-07 | Skills de auditoria e revisão holística de requisitos (`10-revisoes-de-requisitos`) | [log](logs/2026-12-07-12-revisao-holistica-de-requisitos.md) | ativo |
| 13 | 2026-12-08 | Validação de requisitos implementados: registro por RF (critério → teste → execução → evidência) com base validada por hash e regras de revalidação quando requisito ou design mudam, em `06-qualidade/validacoes`, script e skill `validar-requisito` | [log](logs/2026-12-08-13-validacao-de-requisitos-implementados.md) | ativo |
| 14 | 2026-12-08 | Revisão r01 do módulo 01 incorporada ("Dependente", ActionDock, quatro tamanhos de tela, telas Termos e Início do dependente, 42 schemas) e rodada final r02 | [log](logs/2026-12-08-14-revisao-final-identidade-e-familia.md) | ativo |
| 16 | 2026-12-08 | Specs de implementação por RF e componente (`11-especificacoes`): 145 specs do módulo 01, filas por componente e design system por plataforma, script `especificacao.py` | [log](logs/2026-12-08-16-specs-de-implementacao.md) | ativo |
| 15 | 2026-12-08 | Aprovação da r02 do módulo 01 e correção do hash (`rebasear`) | [log](logs/2026-12-08-15-aprovacao-r02-identidade-e-familia.md) | ativo |
| 16 | 2026-12-08 | Contas e projetos dos ambientes: conta AWS de `dev`, projetos Google/Firebase `my-family-pal` (prod) e `my-family-pal-dev` (dev), `.firebaserc` | [log](logs/2026-12-08-16-contas-e-projetos-dos-ambientes.md) | ativo |
| 17 | 2026-12-08 | Requisitos (módulo `06-landing-page`) e design em rascunho da landing page | [log](logs/2026-12-08-17-landing-page.md) | ativo |
| 18 | 2026-12-08 | Revisão r01 da landing incorporada: URLs e código em inglês (HARD), lista de espera antes do lançamento, `support@`, merge da main | [log](logs/2026-12-08-18-revisao-r01-landing-page.md) | ativo |
| 19 | 2026-12-09 | Aprovação da r02 da landing (105 itens; 42/42 RFs prontos) e normalização 3 do hash de revisão | [log](logs/2026-12-09-19-aprovacao-r02-landing-page.md) | ativo |
| 20 | 2026-12-09 | Licença proprietária (todos os direitos reservados) no repositório público | [log](logs/2026-12-09-20-licenca-do-repositorio.md) | ativo |
| 21 | 2026-12-09 | Revisão de requisitos não repete itens já aprovados ou decididos (inclusive em outro módulo) e audita artefatos anexos (`_artefatos/`) | [log](logs/2026-12-09-21-revisao-sem-repetir-aprovados.md) | ativo |
| 22 | 2026-12-09 | Treinos expandidos (referência de funcionalidades: JEFIT): plano com dias, biblioteca de exercícios, execução guiada, resumo e recordes; 23 RFs e 4 telas em rascunho | [log](logs/2026-12-09-22-treinos-expandidos.md) | ativo |
| 23 | 2026-12-09 | Auditoria e revisão r01 do módulo 03: todas as `SAU-P` decididas, dois modelos de plano, progresso sem objetivo, catálogo de exercícios como artefato, ADR-0038 e ADR-0039, `RF-IA-PLANOS-001` | [log](logs/2026-12-09-23-revisao-r01-modulo-03.md) | ativo |
| 24 | 2026-12-10 | Revisões r02 e r03 do módulo 03: módulo aprovado; catálogo de medidas (`ART-MEDIDAS`: circunferências, 3 e 7 dobras) e gordura estimada; ADR-0039 com Live Activity (iOS) e notificação fixa (Android), web fora; ADR-0040 (privacidade do treino em segundo plano) aprovado na r04 | [log](logs/2026-12-10-24-revisao-r02-modulo-03.md) | ativo |
| 25 | 2026-12-10 | Contratos do `servico-saude` (catálogo e 57 JSON Schemas) e telas Objetivos, Progresso e AvaliacaoCorporal com o componente ProgressChart; auditoria 32/47 e rodada r05 do módulo 03 (aprovada); TreinosPlano com o seletor de seção e componente DatePicker; r06 aprovada, módulo 03 com 47/47 RFs prontos | [log](logs/2026-12-10-25-contratos-e-telas-objetivos-progresso.md) | ativo |
| 26 | 2026-12-10 | Área `00-compartilhado` (sigla `APP`) para requisitos genéricos a todos os módulos: `navegacao-principal` (`RF-APP-NAV-001` a `-009`, PQ-251 a PQ-256); módulo `07-inicio` (sigla `INI`, `RF-INI-*`, PQ-257 a PQ-262); rodadas r01 | [log](logs/2026-12-10-26-requisitos-compartilhados-navegacao.md) | ativo |
| 27 | 2026-12-11 | Ligações RF → ADR (`_ligacoes-adr` r01: 39 RFs; `n/a (decidido em …)` aceito pela auditoria); ADR-0042 aprovado; reaprovação dos itens invalidados no 00 (r04, módulo aprovado), 01 (r05, 44/44 prontos) e 07 (r04) | [log](logs/2026-12-11-27-ligacoes-adr-e-reaprovacoes.md) | ativo |
| 28 | 2026-12-11 | Análise do vai e volta na implementação dos módulos 01 e 06: 14 atritos, propostas de skills, requisitos, specs por stack e operação; épico EP-22 (BKL-002 a BKL-017) no backlog | [log](logs/2026-12-11-28-analise-vai-e-volta.md) | ativo |
| 29 | 2026-12-11 | Melhorias do EP-22: autorização permanente e regras de trabalho no `AGENTS.md`, registro de decisões de implementação, cinco skills, `verificar_merge.py`, `verificar_ambiente.sh`, hook de pre-commit e `--confirmado-por` na propagação | [log](logs/2026-12-11-29-melhorias-ep-22.md) |
| 30 | 2026-12-11 | EP-22 na integração do módulo 01: telas a atualizar (BKL-007), dados de exemplo (BKL-009), mapa da tela por stack e medidas do protótipo nas specs (BKL-013, 014) | [log](logs/2026-12-11-30-ep-22-na-integracao.md) |
| 31 | 2026-12-11 | Revisão crítica do EP-22 e travas na auditoria: prova de origem das capturas web, cobertura por cenário e `gate --fechamento`, `pre-voo`, `ligar` e `specs`, telas por plataforma e adiamentos com `DEC`, decisões nas specs, aviso no início da sessão, regras 18 e 19 do `AGENTS.md` (BKL-018 a BKL-028, `DEC-021`) | [log](logs/2026-12-11-31-travas-da-auditoria.md) |
| 32 | 2026-12-12 | Contas AWS da ADR-0001 criadas pelo console: OUs, `mfp-security`, `mfp-shared` e `mfp-prod`, permission sets `ReadOnly` e `SecurityAudit`, perfis SSO no Mac (DEC-022); billing: Budgets de dev e prod, alerta de anomalia em US$ 5 e permission set `Billing` (DEC-023) | [log](logs/2026-12-12-32-contas-aws-adr-0001.md) |
| 33 | 2026-12-12 | IaC da organização (apps `org` e `platform` de `codigo/infra`, com `cdk import` do que foi criado à mão, SCP/RCP em estágio `detached`, baseline OIDC por StackSet, trilha, GuardDuty, Access Analyzer, zona apex) e esteira de infraestrutura (`ci-infra`, `deploy-dev`, `deploy-prod`, `deploy-platform`); nada aplicado na AWS ainda | [log](logs/2026-12-12-33-iac-organizacao-e-ci-cd.md) |
| 34 | 2026-12-12 | Módulo 02 (alimentação) com base no Lifesum: 71 RFs, 5 artefatos, contratos `nutrition`, ADR-0046 a 0050, 7 componentes, 7 telas e 3 fluxos; rodadas r01 a r05, módulo aprovado em 2026-12-13 (71 RFs prontos) | [log](logs/2026-12-12-34-alimentacao-lifesum.md) |
| 35 | 2026-12-12 | Análise de por que o vai e volta continuou no módulo 03 (66 divergências depois de "pronto", 4 rodadas durante o código) e proposta do pacote de implementação fechado, conferido por máquina antes do código; quatro decisões aguardam o responsável | [log](logs/2026-12-12-35-vai-e-volta-modulo-03.md) |
| 36 | 2026-12-12 | Pacote de implementação fechado implementado (`DEC-053` a `DEC-056`): `auditar-prototipo.cjs`, `auditoria_dev.py pronto` e `pacote`, `revisao_requisitos.py recarimbar`, regras 20 a 22 do `AGENTS.md`. Revisão do módulo 02: protótipos sem bloqueio, 24 bloqueios no resto do pacote | [log](logs/2026-12-12-36-pacote-de-implementacao-e-revisao-do-02.md) |
| 37 | 2026-12-13 | Code review retroativo dos 53 PRs mergeados: 10 achados corrigidos num PR (segredo de pseudonimização que faltava e derrubaria o serviço em prod, DLQ do outbox, config da landing em prod, papel de DNS de prod, deploy fora da main, injeção no input `stacks`) e 7 registrados (código em português, logs faltando) | [log](logs/2026-12-13-37-code-review-retroativo.md) |
| 38 | 2026-12-13 | Pacote de implementação do módulo 02: specs, dados de exemplo no formato do contrato, 9 schemas completados, 7 protótipos corrigidos como mecânica, 322 textos no catálogo, roteiro e configuração da auditoria; `pronto` passa em 6 de 8 seções; `DEC-057` a `DEC-059`; faltam DIV-081 e as regras do 00, 01 e 03 | [log](logs/2026-12-13-38-fechar-o-pacote-do-modulo-02.md) |
| 39 | 2026-12-13 | Correção dos bugs do teste manual do módulo 01 no web-app de dev: Família voltando ao Início, link de convite indisponível na landing de dev, atalhos do dependente recarregando a página, nome próprio que não atualizava (também no Android e no iOS) e textos pt-BR na interface en-US; na segunda rodada, aceite dos termos em dois cliques, papel antigo depois de promover ou rebaixar e "Sair da conta" para o dependente vinculado; três escolhas a confirmar na [ata](../08-governanca/atas-e-decisoes/2026-12-13-correcao-bugs-teste-modulo-01.md) | [log](logs/2026-12-13-39-corrigir-bugs-teste-modulo-01.md) |
| 39 | 2026-12-13 | DIV-012 e DIV-015 aplicadas nos requisitos e protótipos do 01 e do 03 (qualquer adulto gerencia dependentes; perfil de saúde opcional em `RN-SAU-PROGRESSO-011`); rodadas r11 do 01 e r13 do 03 aguardando o responsável | [log](logs/2026-12-13-39-dependentes-e-perfil-de-saude.md) |
| 39 | 2026-12-13 | Variantes `mock`/`dev`/`prod` nos apps nativos (ADR-0051 aprovado): plano e fase 1 nos dois apps. Simulados só em módulos `:fake` (Android) e produtos `*Fakes` (iOS), ligados só pela variante mock; dev com login real; falha fechada sem Cognito; dev e prod só com Início e Família; auditorias e Maestro na variante mock. Fase 2 (Treinos e Objetivos) depois do módulo 03 | [log](logs/2026-12-13-39-variantes-mock-dev-prod.md) |
| 39 | 2026-12-13 | Logs, tracing e observabilidade (ADRs 0010, 0011, 0012, 0014): métricas EMF e consumidor de projeções no `service-kit`, pilhas `observability` e `monitoring` com alarmes, amostragem X-Ray, proteção de dados dos logs em prod e RUM; redação na origem e `last_trace_id` no Android e iOS; 16 decisões delegadas aguardando confirmação | [log](logs/2026-12-13-39-observabilidade.md) |
| 40 | 2026-12-13 | Tradução do código para inglês, primeira leva (`RNF-MANUT-015`, achado 11 do code review): 466 arquivos de serviços, web, Android, iOS e Maestro; textos de interface, títulos de cenário e dados de exemplo ficam; 142 arquivos das branches ativas adiados para uma segunda leva | [log](logs/2026-12-13-40-traduzir-codigo-para-ingles.md) |
| 41 | 2026-12-13 | Revisão geral de RFs, RNFs e ADRs: 103 de 286 RFs implementados (47 no PR 68), 60 de 219 RNFs, 26 de 50 ADRs; backlog com a situação por módulo e por épico e os épicos EP-23 a EP-26 | [log](logs/2026-12-13-41-revisao-geral-rf-rnf-adr.md) | ativo |
| 42 | 2026-12-13 | Firebase App Distribution para a variante dev, Firebase SDK (Crashlytics) em dev e prod nos dois apps, chaves de upload por ambiente nos GitHub Environments e `android-release.yml` (ADR-0057, DEC-080); Cognito de prod ligado nos apps; iOS sem conta Apple no backlog EP-27 | [log](logs/2026-12-13-42-distribuicao-e-assinatura-dos-apps.md) | ativo |
| 43 | 2026-12-13 | Módulo 04 (assistente) escrito no formato do pacote: 37 RFs e 164 cenários em 7 capacidades, contratos `agent`, ADR-0052 a 0056 (propostos), 3 telas geradas de conversas gravadas, ProposalCard, e a **avaliação do assistente como contexto de qualidade próprio** (113 casos, limiares estatísticos, rubricas; portão GA). `pronto` passa em tudo menos na aprovação; rodada r01 aguarda o responsável | [log](logs/2026-12-13-43-modulo-04-assistente.md) |
| 44 | 2026-12-13 | Módulo 04, retornos da r01: modo de acompanhamento do treino (ADR-0065, `RF-IA-TREINO-001` a `-008`, WorkoutCoach), cartões de visualização (ViewCard, 6 variantes), foto e ditado por voz (ADR-0064), limite de tentativas do agente (ADR-0063), e **qualidade do modelo por telemetria no lugar da avaliação automatizada** (ADR-0053 reescrito, 16 sinais, `BKL-036`). 50 RFs, protótipo com 94 estados; `DEC-088` a `DEC-094`; rodadas r02 e r03 registradas e as três propagadas: **módulo 04 aprovado** | [log](logs/2026-12-13-44-modulo-04-retornos-da-r01.md) | ativo |
| 45 | 2026-12-13 | Landing em prod pelo Amplify (só a landing, no apex, pelo pipeline, registros na zona da `mfp-shared` pela `mfp-dns-prod-writer`; DEC-160) e `servico-lista-de-espera` (ADR-0037: commands públicos, e-mail de confirmação pelo SES com DKIM, bounces; DEC-161, PQ-340); SES ainda no sandbox; web-app em prod no mesmo deploy (DEC-166), sem os módulos sem serviço (DEC-167) | [log](logs/2026-12-13-45-landing-prod-e-lista-de-espera.md) | ativo |
| 46 | 2026-12-13 | Implementação do módulo 03 (saúde e exercícios) em servico-saude, web, Android e iOS; rodadas r09 a r12 aprovadas; gate de fechamento da auditoria de dev passou com 47/47 RFs; `DEC-067` (exceção de aderência de 6 capturas iOS e decisões de plataforma) | [log](logs/2026-12-13-46-implementacao-modulo-03.md) |
| 47 | 2026-12-13 | Code review dos PRs abertos (62, 64, 65, 66, 67, 68): 62, 64, 65 e 66 aprovados com correções nas branches; 67 e 68 ainda não; ordem de merge 62 → 65 → 64 → 66; proposta de CI que rode os testes de código ([ata](../08-governanca/atas-e-decisoes/2026-12-13-code-review-prs-abertos/README.md)) |
| 48 | 2026-12-13 | Backoffice v1: módulo 05 reescrito (frontend com ações de um clique, API de gestão com lotes, servidor MCP com paridade; 57 RFs em 8 capacidades), ADR-0060 a ADR-0062, componente `mcp-backoffice`, rodada r01 aprovada | [log](logs/2026-12-13-48-backoffice-v1.md) | ativo |
| 49 | 2026-12-13 | Design do backoffice v1: componentes DataTable e InlineConfirm, 9 telas web (62 estados), 3 fluxos, coluna Tela do 05 na matriz, rodada r02 do 05 aprovada | [log](logs/2026-12-13-49-backoffice-design.md) | ativo |
| 50 | 2026-12-13 | Catálogo de contratos da API de gestão do backoffice: 45 commands, 34 queries e 8 eventos `Admin*` com schemas gerados por `admin_contracts.py`, coluna Contratos do 05 preenchida, auditoria do 05 com 57/57 RFs prontos (DEC-180) | [log](logs/2026-12-13-50-backoffice-contratos.md) | ativo |
| 51 | 2026-12-13 | "Sobre o app" na tela Família: capacidade `sobre-o-app` no módulo 01 (`RF-IDF-SOBRE-001` a `-006`: FAQ, Termos e Política pela landing, licenças de código aberto e atribuições de dados), tela `SobreApp`, 33 textos no catálogo, rodada r13 ([log](logs/2026-12-13-39-sobre-o-app.md)) |
| 52 | 2026-12-13 | Design system consolidado, notas e mapa de navegação | [log](logs/2026-12-13-52-design-system-consolidado.md) |
| 53 | 2026-12-13 | Nenhum mock na AWS: ADR-0067 (aprovado), DEC-240 a DEC-249, entrada da Lambda só AWS, gêmeos `*.local`/`*.release` no web, fase 2 da ADR-0051 concluída, `verificar-sem-mock` no synth e na CI, PR 91 | [log](logs/2026-12-13-53-sem-mock-na-aws.md) | ativo |
| 54 | 2026-12-13 | Catálogo de alimentos do módulo 02 no `servico-alimentacao` (comandos, consultas, IaC) e no web-app (telas Alimentos, 33 testes por cenário); 14 RFs com registro de validação; aderência 23 de 44 em 95%, o resto com exceção e adiamento na `DEC-071`; PR 67 em rascunho | [log](logs/2026-12-13-45-implementar-catalogo-de-alimentos-web.md) |
| 55 | 2026-12-13 | Teste E2E manual do módulo 01 no web-app de dev, em duas rodadas: 12 fluxos passaram, 4 parciais e 4 falharam; bugs B1 a B10 (correção pedida no [prompt 004](../98-prompt/2026-12-13-004-corrigir-bugs-teste-modulo-01.md)); log trazido para a main em 2026-12-16 | [log](logs/2026-12-13-55-teste-e2e-modulo-01-web-dev.md) | ativo |
| 21 | 2026-12-09 | Catálogo único de textos e traduções dos apps | [log](logs/2026-12-09-21-catalogo-de-textos.md) | ativo |
| 26 | 2026-12-10 | Auditoria de desenvolvimento por RF | [log](logs/2026-12-10-26-auditoria-de-desenvolvimento.md) | ativo |
| 27 | 2026-12-11 | Revisão do backlog | [log](logs/2026-12-11-27-revisao-do-backlog.md) | ativo |
| 40 | 2026-12-13 | Code review dos PRs abertos (62, 64 a 68) | [log](logs/2026-12-13-40-code-review-prs-abertos.md) | ativo |
| 50 | 2026-12-13 | App iOS de dev no Mac com Apple ID gratuito | [log](logs/2026-12-13-50-app-ios-no-mac.md) | ativo |
| 51 | 2026-12-13 | "Sobre o app" nos três apps | [log](logs/2026-12-13-51-implementar-sobre-o-app.md) | ativo |
| 54 | 2026-12-14 | Sessão do web-app ao abrir um link direto (token handler) | [log](logs/2026-12-14-54-sessao-web-ao-abrir-link.md) | ativo |
| 55 | 2026-12-14 | Revisão dos pedidos do backlog (78 itens, PR 116) | [log](logs/2026-12-14-55-revisao-dos-pedidos-do-backlog.md) | ativo |
| 56 | 2026-12-14 | Módulo 02 por capacidade: Receitas (PR 133) | [log](logs/2026-12-14-56-corrigir-receitas-do-modulo-02.md) | ativo |
| 57 | 2026-12-14 | Módulo 02 por capacidade: Cardápio semanal (PR 135) | [log](logs/2026-12-14-57-corrigir-cardapio-do-modulo-02.md) | ativo |
| — | 2026-12-14 | Cardápio no protótipo r11 e cr01 da alimentação | [log](logs/2026-12-14-cardapio-r11-e-cr01.md) | ativo |
| — | 2026-12-14 | Controles de plataforma do assistente (ADR-0072) | [log](logs/2026-12-14-controles-do-agente-netflix.md) | ativo |
| — | 2026-12-14 | Alarmes do CloudWatch agregados por conta (ADR-0073) | [log](logs/2026-12-14-alarmes-do-cloudwatch.md) | ativo |
| — | 2026-12-15 | Revisão do pt-BR e da classificação dos 842 exercícios | [log](logs/2026-12-15-traducoes-dos-exercicios.md) | ativo |
| — | 2026-12-16 | Skill de revisão de PR (DEC-600) | [log](logs/2026-12-16-skill-de-revisao-de-pr.md) | ativo |
| — | 2026-12-16 | Plano da primeira rodada de feedbacks: 69 itens em threads por módulo (DEC-522 a DEC-528) | [log](logs/2026-12-16-primeira-rodada-de-feedbacks.md) | ativo |
| — | 2026-12-16 | Módulo 00, primeira rodada de feedbacks (r13 e r14) | [log](logs/2026-12-16-modulo-00-primeira-rodada.md) | ativo |
| — | 2026-12-17 | Portões por capacidade (ADR-0081) | [log](logs/2026-12-17-portoes-por-capacidade.md) | ativo |
| — | 2026-12-17 | Ways of working (DEC-670 a DEC-673) | [log](logs/2026-12-17-ways-of-working.md) | ativo |
| — | 2026-12-19 | Rodada r18 do 02 e r16 do 00 (feedbacks da alimentação, parte 1) | [log](logs/2026-12-19-rodada-r18-alimentacao.md) | ativo |
| — | 2026-12-19 | Rodada r19 do 02 (feedbacks da alimentação, parte 2) | [log](logs/2026-12-19-rodada-r19-alimentacao.md) | ativo |
| — | 2026-12-19 | Rodada r31 do 03 (tela de treinos) | [log](logs/2026-12-19-rodada-r31-tela-de-treinos.md) | ativo |
| — | 2026-12-20 | Congelamento: estado de cada thread e índice dos 69 itens da rodada de feedbacks, na branch `claude/open-items-2026-12-20` | `09-memoria-multi-sessao/open-items-2026-12-20/` | ativo |
| — | 2026-12-21 | Arquitetura do CQRS: desenho draw.io e narrativa elo por elo, com as divergências entre documento e código | [log](logs/2026-12-21-arquitetura-cqrs.md) | ativo |
| — | 2026-12-22 | MCP para membros, liberado membro a membro: ADR-0084, 8 RFs no 04 e 3 no 05, aprovados nas rodadas r08 e r06 (DEC-940 a DEC-943); telas aprovadas nas rodadas r09 do 04 e r07 do 05 (DEC-944); contratos do acesso escritos; assistente pausado aprovado na r10 do 04 (DEC-945); falta a prova do login em dev | [log](logs/2026-12-22-mcp-para-membros.md) | ativo |
| — | 2026-12-22 | Rodada r11 do 07: o painel do Início pronto para o código (regras que faltavam, duas consultas propostas, textos, dados de exemplo e roteiro de captura) | [log](logs/2026-12-22-rodada-r11-inicio-painel.md) | ativo |
| — | 2026-12-23 | Código do módulo 04: base do `api-agente`, início e histórico de conversas | [log](logs/2026-12-23-modulo-do-assistente.md) | ativo |
| — | 2026-12-23 | Tela de treinos no web: protótipo `TreinosPlano` alinhado ao requisito (REV-011) e os itens TRE e EXR da r31 | [log](logs/2026-12-23-tela-de-treinos-no-web.md) | ativo |
| — | 2026-12-23 | Sobras da base: logotipo de quatro blocos no 06 (r05) e ordem da navegação pelo assistente no 00 (r18), aprovadas em 2026-12-23; carga em prod registrada; E2E do ADR-0078 da família no web passou contra dev e achou a DIV-551 (PR 449) | [log](logs/2026-12-23-sobras-da-base.md) | ativo |
| — | 2026-12-23 | Padrões de série do membro (TRE-13): rodadas r34 do 03 e r32 do 01 aprovadas, código do serviço e do web feito; faltam Android, iOS e a jornada E2E | [log](logs/2026-12-23-padroes-de-serie-do-treino.md) | ativo |
| — | 2026-12-23 | "No cardápio" de um alimento e Fechar dos avisos do cardápio (módulo 02) | [log](logs/2026-12-23-no-cardapio-da-alimentacao.md) | ativo |
| — | 2026-12-24 | Lista de compras automática (módulo 02): capacidade `lista-de-compras`, 7 RFs e protótipo aprovados na r22 (DEC-1220); auditoria dos 7 RFs passou; serviço e web implementados no PR 475 (DEC-1221); Android e iOS depois | [log](logs/2026-12-24-lista-de-compras.md) | ativo |
| — | 2026-12-24 | Módulo de onboarding: requisitos, ADR-0091 e protótipo animado (módulo 09) | [log](logs/2026-12-24-modulo-de-onboarding.md) | ativo |
| — | 2026-12-24 | Cartões de visualização do assistente, serviço e web (RF-IA-CONVERSA-016) | [log](logs/2026-12-24-cartoes-de-visualizacao.md) | ativo |
| — | 2026-12-24 | Esqueleto de carregamento nas telas de alimentação: web pronto (PR 525); faltam Android e iPhone | [log](logs/2026-12-24-esqueleto-de-carregamento.md) | ativo |
| — | 2026-12-24 | O assistente conduz o treino em andamento (`RF-IA-TREINO-001` a `-008`): serviço e painel no web | [log](logs/2026-12-24-assistente-modo-treino.md) | ativo |
| — | 2026-12-24 | Convites, vínculo do dependente, idioma e unidades pelo assistente (`RF-IA-CONVERSA-010`): serviço; o web entra num PR à parte | [log](logs/2026-12-24-familia-pelo-assistente.md) | ativo |
| — | 2026-12-24 | Itens da alimentação (módulo 02): alimento composto no serviço e no web (`RF-ALI-ALIMENTO-018`, DEC-1670) e alimentos do dia a dia (`RF-ALI-MACRO-013`, DEC-1673); depois carga das receitas e receitas do app | [log](logs/2026-12-24-itens-da-alimentacao.md) | ativo |
