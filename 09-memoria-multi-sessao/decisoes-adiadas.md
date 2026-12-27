---
id: MEM-DECISOES-ADIADAS
status: ativo
deriva_de: [99-temp/my-family-pal-review (revisão do responsável, 2026-12-07), 08-governanca/atas-e-decisoes/2026-12-07-revisao-do-responsavel.md, 08-governanca/backlog/perguntas-em-aberto.md]
afeta: [AGENTS.md, 09-memoria-multi-sessao/RESUMO.md]
atualizado: 2026-12-13
---

# Decisões adiadas e revisões pendentes

Registro das decisões que o responsável **adiou de propósito** para tomar mais perto da implementação, e do que ainda **não foi revisado**. Cada entrada tem um **gatilho de retomada**: o momento em que a decisão passa a bloquear o trabalho.

Este arquivo é memória de trabalho: aponta para onde a decisão será registrada (ADR, ata, RF, registro de perguntas), mas não decide nada.

## Como usar

1. **Antes de começar** um épico, um componente ou uma fase, procure aqui o gatilho correspondente (coluna "Retomar quando"). Use os gatilhos padronizados da tabela abaixo para buscar.
2. Se houver entrada com o gatilho atingido, **leve a decisão ao responsável antes de implementar**, com o contexto e as opções já documentadas nos links. Não decida sozinho e não implemente "provisoriamente" o que depende dela.
3. Quando o responsável decidir: registre a decisão no lugar indicado (ADR, ata, RF ou registro de perguntas), mude o **Estado** aqui para `decidido`, com data e link, e mantenha a linha. Ela sai na próxima consolidação do `RESUMO.md`.
4. Se a decisão for adiada de novo, atualize o gatilho e anote a data.

### Gatilhos padronizados

| Gatilho | Quando acontece |
|---|---|
| `IMPL:api-agente` | Início da implementação do assistente (épico do assistente ou PoC do AgentCore, `08-governanca/pesquisas` PES-02) |
| `IMPL:identidade` | Início da implementação de `servico-identidade-familia`, das telas de entrada e convite nos apps, ou do Cognito no IaC |
| `IMPL:web-admin-app` | Início das funcionalidades do backoffice além da fundação, ou da criação do pool de identidade do backoffice no IaC |
| `FASE-1` | Início da Fase 1 (alimentação) do roadmap ou de `servico-alimentacao` |
| `FASE-2` | Início da Fase 2 (saúde) do roadmap ou de `servico-saude` |
| `DADOS-REAIS` | Antes de coletar dados reais (saúde, dependentes) em `prod`: beta pública ou lançamento |
| `LOJAS` | Antes da primeira submissão às lojas (teste externo no TestFlight, teste fechado no Google Play) |
| `REVISAO` | Próxima rodada de revisão do responsável (página de revisão em `99-temp/revisao-my-family-pal.html`) |
| `EVIDENCIAS` | Quando as evidências da auditoria de desenvolvimento precisarem sair do Mac do responsável: auditoria rodando na CI ou em outra máquina, outra pessoa no projeto, ou o volume de capturas pesando no disco do Mac |

## 1. Decisões adiadas pelo responsável

| ID | Item adiado | O que falta decidir | Onde está o contexto | Retomar quando | Registrar a decisão em | Estado |
|---|---|---|---|---|---|---|
| ADI-001 | **ADR-0024: provedor de LLM** (Amazon Bedrock proposto) | Provedor e modelos do assistente; residência da inferência (hoje: região primária `us-east-1`, PQ-053); relação com a PoC do AgentCore. As metas de custo do LLM já foram aceitas (PQ-038: US$ 1/família/mês, teto US$ 3) | `03-arquitetura/01-sistema/02-decisoes-adr/0024-provedor-llm-amazon-bedrock.md`; `03-arquitetura/01-sistema/06-integracoes`; PQ-038, PQ-053 | `IMPL:api-agente` | ADR-0024 (aprovar, substituir ou reescrever) | decidido (2026-12-13, revisões r01 e r02 do módulo 04: ADR-0024 aprovado); antes: em revisão (2026-12-13: proposta escrita, rodada r01 do módulo 04; antes: adiado, 2026-12-07; reafirmado em 2026-12-12, revisões r01 e r02 do 02; na r02, o que dependia de LLM saiu do módulo 02) |
| ADI-002 | **PQ-046: laço de agente próprio × framework de agentes** | Laço próprio sobre a API Converse ou framework (e se um framework em Python justificaria exceção ao ADR-0016/0033) | Registro de perguntas, PQ-046; `03-arquitetura/02-por-componente/api-agente` | `IMPL:api-agente` (junto com ADI-001) | Novo ADR ou ADR-0024 | decidido (2026-12-13, revisão r01 do módulo 04: ADR-0052 aprovado, laço próprio); antes: em revisão (2026-12-13: proposta escrita, rodada r01 do módulo 04; antes: adiado, 2026-12-07) |
| ADI-003 | **Revisão do módulo 01: identidade e família** (RFs) | Aprovar os RFs do módulo. As decisões das PQ-020 a 026, 028, 030, 051, 059 e 060 já foram aplicadas nele | `01-requisitos-funcionais/01-identidade-e-familia/` | `IMPL:identidade` | Status dos RFs + ata | aprovado (2026-12-08): rodada r02 registrada com os 44 RFs e o módulo aprovados (`10-revisoes-de-requisitos/01-identidade-e-familia`) |
| ADI-004 | **Revisão do módulo 04: assistente de IA** (RFs) | Aprovar os RFs, o catálogo de ferramentas e os níveis de confirmação. PQ-039, 040 e 041 já aplicadas | `01-requisitos-funcionais/04-assistente-ia/` | `IMPL:api-agente` | Status dos RFs + ata | decidido (2026-12-13, revisões r01 a r03 do módulo 04: módulo, 50 RFs e 8 capacidades aprovados; 2026-12-14, revisão r05: módulo, catálogo de ferramentas e confirmações e limites reaprovados depois do alinhamento com a DIV-015, code review cr01 AST-005; 2026-12-22, revisão r08: módulo, 8 RFs de acesso por MCP e ADR-0084 aprovados); antes: em revisão (2026-12-13: proposta escrita, rodada r01 do módulo 04; antes: adiado, 2026-12-07) |
| ADI-005 | **Revisão do módulo 02: alimentação** (RFs) | Aprovar os RFs (catálogo de alimentos dos EUA, receitas, metas de macros, cardápio semanal, replicar refeição). PQ-145 e 147 já aplicadas; as perguntas ALI-P-* abertas entram nesta revisão | `01-requisitos-funcionais/02-alimentacao/` | `FASE-1` | Status dos RFs + ata | aprovado (2026-12-13): rodadas r01 a r03 registradas, módulo, 71 RFs, telas, componentes e fluxos aprovados; ADR-0047 volta na r04 sem a foto e ADR-0024 segue adiado (`10-revisoes-de-requisitos/02-alimentacao`) |
| ADI-006 | **Revisão do módulo 03: saúde e exercícios** (RFs) | Aprovar os RFs (treinos, objetivos, progresso); perguntas SAU-P-* abertas | `01-requisitos-funcionais/03-saude-e-exercicios/` | `FASE-2` | Status dos RFs + ata | aprovado (2026-12-10): rodadas r01 e r02 (2026-12-09) e r03 (2026-12-10) registradas, com os 47 RFs e o módulo aprovados (`10-revisoes-de-requisitos/03-saude-e-exercicios`) |
| ADI-007 | **Revisão do módulo 05: backoffice** (RFs) | Aprovar os RFs (catálogo base, usuários e famílias, monitoramento do assistente, dashboard de custos da PQ-038); perguntas BKO-P-* abertas | `01-requisitos-funcionais/05-backoffice/` | `IMPL:web-admin-app` | Status dos RFs + ata | aprovado (2026-12-13): módulo v1 reescrito (57 RFs em 8 capacidades, inclusive o teto do assistente configurável) e aprovado inteiro na rodada r01, com ADR-0060 a ADR-0062 (`10-revisoes-de-requisitos/05-backoffice`); 2026-12-22, revisão r06: 3 RFs de acesso ao MCP de membros aprovados |
| ADI-008 | **PQ-063: administradores e IdP do backoffice** | Quem são os administradores iniciais; IdP (usuário e senha + MFA no pool, ou Google corporativo federado); papéis de operador; capacidade `gestao-de-operadores` | Registro, PQ-063; ADR-0015 (pool separado com MFA); `01-requisitos-funcionais/05-backoffice` (BKO-P-01) | `IMPL:web-admin-app` | ADR-0015 (evolução) + RF do backoffice | respondido (2026-12-13): ADR-0060 aprovado e BKO-P-16/BKO-P-18 decididas na rodada r01 do 05 |
| ADI-009 | **PQ-050: validação jurídica de privacidade** | Validação por advogado das regras de dados de dependentes e de saúde. Com o mercado primário nos EUA (PQ-001) e os dados em `us-east-1` (PQ-067), o escopo passa a ser **COPPA e leis estaduais dos EUA**, mais a LGPD para usuários no Brasil (transferência internacional). Inclui a foto que o dependente com conta manda ao assistente, lida por um modelo de IA: sem a validação, ela não é liberada em `prod` (`DEC-2200`, `RN-IA-CONVERSA-024`). Quem é o responsável por privacidade (DPO) e qual é o canal do titular | `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`; riscos; PQ-050, PQ-051 (termos e política) | `DADOS-REAIS` | RNF de privacidade + ata | retomado (2026-12-27, revisão `2026-12-27-decisoes-pendentes`: começar agora a validação, com `prod` aberto; falta o parecer; antes: adiado, 2026-12-07) |
| ADI-010 | **PQ-054: políticas de público infantil das lojas** | Se dependentes com conta vinculada enquadram o app nas políticas infantis do Google Play e da App Store, e se isso restringe analytics e SDKs (Firebase, GA4) | Registro, PQ-054; `03-arquitetura/01-sistema/06-integracoes`; ADR-0012 | `LOJAS` (e antes de ativar analytics nos apps) | RNF de privacidade e de componente + ADR-0012 | adiado (2026-12-07) |
| ADI-011 | **PQ-215: conteúdo compartilhado na exclusão de conta** | Se o que o usuário criou para a família (ex.: receitas) é excluído junto com a conta ou anonimizado e mantido. O responsável respondeu "nada foi criado ainda" | Registro, PQ-215; `RN-IDF-AUTH-010`; `RN-IDF-FAMILIA-011` (saída da família anonimiza) | `IMPL:identidade` (ao implementar `CMD-DeleteUserAccount`) ou `FASE-1` (quando receitas existirem), o que vier antes | `RN-IDF-AUTH-010` + registro de perguntas | decidido (2026-12-27, revisão `2026-12-27-decisoes-pendentes`: fica na família, sem o nome de quem criou; falta mudar a `RN-IDF-AUTH-010` na próxima rodada do 01; antes: adiado, 2026-12-07) |
| ADI-012 | **ADR-0045: onde guardar as evidências da auditoria** (bucket S3 na conta `mfp-dev` ou numa conta compartilhada, `mfp-shared`) | A conta do bucket, a retenção e o custo (ADR-0045 §1, §3 e §7; PQ-270 a PQ-273 do PR 20). **Enquanto isso (`DEC-602`, 2026-12-16):** as imagens da auditoria ficam no Mac do responsável, em `/Users/jessicatitschkoski/projects/my-family-pal-screenshots`, fora do repositório, numa subpasta por worktree | [PR 20](https://github.com/titsch-guilherme/myfamilypal/pull/20) (ADR-0045, `proposto`); ADR-0044 (pergunta em aberto 2) | `EVIDENCIAS` | ADR-0045 (aprovar, trocar a conta ou rejeitar) | adiado (2026-12-11) |
| ADI-013 | **ALI-P-33: registro de refeição por descrição livre no assistente** (`RF-IA-REGISTRO-001`) | Se o assistente registra no diário a partir de "comi dois ovos e um pão", com cartão para confirmar | `01-requisitos-funcionais/04-assistente-ia/capacidades/registro-alimentar`; revisão r01 do 02 | `IMPL:api-agente` (junto com ADI-001 e ADI-004) | Status do RF + ata | decidido (2026-12-13, revisão r02 do módulo 04: `RF-IA-REGISTRO-001` aprovado); antes: em revisão (2026-12-13: proposta escrita, rodada r01 do módulo 04; antes: adiado, 2026-12-12, revisão r01 do 02) |
| ADI-014 | **Avaliação automatizada do assistente** (casos contra o modelo real, rubricas, modelo juiz, portão antes da promoção) | Quando o custo por rodada cabe no orçamento e que limiares valem | `06-qualidade/avaliacao-do-assistente/automacao-adiada`; ADR-0053; `BKL-036` | Quando os sinais de telemetria mostrarem regressões que a leitura semanal não pega a tempo, ou quando houver orçamento | ADR-0053 (nova versão) + backlog | adiado (2026-12-13, revisão r01 do módulo 04: "Deixe a esteira de automação e rubrica via judge no backlog apenas para implementação futura") |

## 2. Revisões pendentes (ainda não revisadas pelo responsável)

Não foram adiadas: foram produzidas depois da rodada de revisão ou ficaram fora dela. Entram na próxima rodada (`REVISAO`).

| ID | O quê | Por que está pendente | Onde | Retomar quando |
|---|---|---|---|---|
| REV-001 | ADRs 0031–0034 (mobile multi-modular, web hexagonal com microfrontends, Fastify hexagonal, monorepo pnpm/Node 26) | Criados na iteração 06, depois da revisão | `03-arquitetura/01-sistema/02-decisoes-adr/` | `REVISAO` |
| REV-002 | ADRs 0035 (ambiente local completo) e 0036 (workflows, templates de PR, testes locais) | Criados nesta iteração para incorporar o pedido de alterações em qualidade/CI | idem | `REVISAO` |
| REV-003 | 20 escolhas técnicas da iteração 06 (três contrariam documentos) | Listadas na ata da iteração 06, seção 2 | `08-governanca/atas-e-decisoes/2026-12-07-iteracao-06.md` | `REVISAO` |
| REV-004 | 72 documentos que você aprovou na versão da iteração 05 e que a iteração 06 alterou depois. Não foram marcados como `aprovado` | A aprovação valeu para o texto anterior | Lista no log da iteração 07 (`logs/2026-12-07-07-incorporacao-da-revisao.md`) | `REVISAO` |
| REV-005 | Perguntas de prioridade Média e Baixa (PQ-001 a 147) e as PQ-148 a 197 da iteração 06 | A revisão cobriu só as 33 de prioridade Alta | Registro de perguntas, filtro por estado `aberta` | Pelo gatilho de cada uma (seção 3) ou `REVISAO` |
| REV-006 | ADR-0042 (offline first para leitura, online first para ações) e os RFs `RF-APP-DADOS-001` a `-005` (`proposto`; módulo `00-compartilhado` ainda `rascunho`) | Criados depois das rodadas r01 a r03 do `00-compartilhado`; os protótipos aprovados ainda não mostram puxar para atualizar nem o botão "Atualizar" | `03-arquitetura/01-sistema/02-decisoes-adr/0042-*.md`; `01-requisitos-funcionais/00-compartilhado/capacidades/dados-e-conexao/` | `REVISAO` (antes de implementar RF-APP-DADOS) |
| REV-007 | Reaprovar 6 telas da landing alteradas para seguir requisitos aprovados mais novos (lista de espera, rodapé, excluir conta, recursos) | A auditoria marca "Telas aprovadas" em falta até a reaprovação | [PR 22](https://github.com/titsch-guilherme/myfamilypal/pull/22); `/revisar-requisito 06` | Agora: bloqueia o G0 da landing |
| REV-008 | Reaprovar 5 protótipos do módulo 01 (Convite, Compartilhar, MembroPendente, PerfilAdulto, FamiliaAdaptativa) | Atualizados pela thread do web; 17 RFs falham em "Telas aprovadas" | [PR 25](https://github.com/titsch-guilherme/myfamilypal/pull/25), [PR 26](https://github.com/titsch-guilherme/myfamilypal/pull/26); rodada r04 do módulo 01 | Agora: bloqueia o G0 do módulo 01 nos três apps |
| REV-009 | Aceite da medição das capturas nativas do iOS sem corte (como no Android) | Mudança em `comparar-design.cjs` feita no PR 24, à espera do ok | [PR 24](https://github.com/titsch-guilherme/myfamilypal/pull/24) | Agora: define o resultado do G0 no iOS |
| REV-010 | ADR-0072 (controles de plataforma do assistente), `RNF-AGENTE-SEG-016` a `-019`, `RNF-AGENTE-QUAL-005` e `-006`, `RF-IA-CONVERSA-018`, `RF-BKO-USOIA-007` e `-008`, `PQ-349`. Inclui a VPC fechada para o agente, que só entra com ferramenta que lê conteúdo de fora ou quando o custo fixo couber no orçamento (ADR-0072 §7) | Criados em 2026-12-14 a partir do post da Netflix sobre agentes (DEC-500), depois das rodadas dos módulos 04 e 05 | `03-arquitetura/01-sistema/02-decisoes-adr/0072-controles-de-plataforma-do-assistente.md` | aprovado em 2026-12-14 (04 r07, 05 r05), exceto os RNF; a VPC fica para `IMPL:api-agente` (PoC do ADR-0007) |
| REV-011 | Devolver a troca de modelo ("Por dia da semana" / "Por estrutura") ao menu do plano no protótipo `TreinosPlano` (estado `acoesPlano`), como pede o RF-SAU-TREINO-010 C08 | A r31 tirou o item do menu; a DEC-811 o manteve no web e aceitou a captura como exceção | `05-design/telas/3-aprovado/saude-e-exercicios/TreinosPlano`; DEC-811 | **Concluída.** Decidida na r33 do 03 (2026-12-20, Guilherme): volta ao protótipo. Corrigido em 2026-12-23 (DIV-530), sem as exceções da DEC-811 |

## 3. Perguntas abertas por gatilho

Gerado a partir de `08-governanca/backlog/perguntas-em-aberto.md` em 2026-12-07 (coluna "Bloqueia"). O registro é a fonte: confira o estado lá antes de usar esta lista.

| Bloqueia | Gatilho de retomada | Alta | Média | Baixa |
|---|---|---|---|---|
| VIS-FASE-0 | Fase 0 — fundação (nuvem, identidade, apps, assistente mínimo) | PQ-148, PQ-180, PQ-182, PQ-188, PQ-191, PQ-221 | PQ-002, PQ-003, PQ-004, PQ-009, PQ-010, PQ-017, PQ-027, PQ-029, PQ-031, PQ-037, PQ-137, PQ-138, PQ-042, PQ-047, PQ-052, PQ-055, PQ-056, PQ-057, PQ-058, PQ-062, PQ-064, PQ-065, PQ-070, PQ-072, PQ-074, PQ-075, PQ-079, PQ-080, PQ-083, PQ-085, PQ-088, PQ-089, PQ-090, PQ-091, PQ-092, PQ-095, PQ-098, PQ-099, PQ-101, PQ-133, PQ-134, PQ-136, PQ-150, PQ-151, PQ-153, PQ-158, PQ-159, PQ-160, PQ-162, PQ-163, PQ-164, PQ-166, PQ-167, PQ-168, PQ-169, PQ-171, PQ-172, PQ-175, PQ-177, PQ-178, PQ-179, PQ-181, PQ-183, PQ-184, PQ-186, PQ-187, PQ-189, PQ-190, PQ-192, PQ-194, PQ-198, PQ-201, PQ-203, PQ-205, PQ-206, PQ-208, PQ-211, PQ-214, PQ-218, PQ-219, PQ-223, PQ-225, PQ-226, PQ-227, PQ-228, PQ-229, PQ-231 | PQ-006, PQ-016, PQ-032, PQ-033, PQ-034, PQ-035, PQ-036, PQ-139, PQ-044, PQ-049, PQ-140, PQ-066, PQ-071, PQ-076, PQ-077, PQ-081, PQ-082, PQ-142, PQ-086, PQ-087, PQ-093, PQ-094, PQ-096, PQ-097, PQ-100, PQ-102, PQ-103, PQ-104, PQ-135, PQ-152, PQ-154, PQ-155, PQ-157, PQ-165, PQ-170, PQ-173, PQ-193, PQ-195, PQ-196, PQ-209, PQ-213, PQ-216, PQ-217, PQ-222, PQ-224, PQ-230 |
| VIS-FASE-1 | Fase 1 — alimentação (`FASE-1`) | — | PQ-141, PQ-149, PQ-200, PQ-207, PQ-210 | PQ-008, PQ-018, PQ-019, PQ-045, PQ-084, PQ-105, PQ-107, PQ-108, PQ-109, PQ-110, PQ-111, PQ-113, PQ-114, PQ-115, PQ-116, PQ-117, PQ-118, PQ-119, PQ-120, PQ-121, PQ-143, PQ-132, PQ-161, PQ-174, PQ-176, PQ-185, PQ-202, PQ-220 |
| VIS-FASE-2 | Fase 2 — saúde (`FASE-2`) | — | — | PQ-124, PQ-125, PQ-126, PQ-127, PQ-128, PQ-129, PQ-130, PQ-131, PQ-156 |
| VIS-FASE-3 | Antes da fase correspondente do roadmap | — | — | PQ-005, PQ-007, PQ-014, PQ-015, PQ-043 |
| VIS-FASE-4 | Antes da fase correspondente do roadmap | — | — | PQ-012 |
| VIS-FASE-5 | Antes da fase correspondente do roadmap | — | — | PQ-013 |
| VIS-FASE-6 | Antes da fase correspondente do roadmap | — | — | PQ-011 |
| — | Antes da fase correspondente do roadmap | — | — | PQ-197 |

Total ainda aberto: **190 perguntas**. Destas, 15 estão `encaminhadas` (já têm proposta em RNF/ADR; aprovar a proposta fecha a pergunta): PQ-047, PQ-052, PQ-057, PQ-070, PQ-076, PQ-079, PQ-082, PQ-087, PQ-091, PQ-094, PQ-101, PQ-102, PQ-155, PQ-157, PQ-198.

Regra prática: as de **Alta** da Fase 0 devem ser levadas ao responsável antes de iniciar o épico correspondente do backlog (`08-governanca/backlog/README.md`); as de Média/Baixa, no gatilho da fase ou na próxima rodada de revisão (`REVISAO`).

