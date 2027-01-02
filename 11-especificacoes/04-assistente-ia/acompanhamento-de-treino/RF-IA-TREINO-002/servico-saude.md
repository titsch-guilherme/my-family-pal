---
id: ESP-RF-IA-TREINO-002-servico-saude
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-IA-TREINO-002
componente: servico-saude
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/acompanhamento-de-treino/historias-de-usuario, 10-revisoes-de-requisitos/04-assistente-ia]
afeta: [servico-saude]
base: b1e3f731df1ed2c9
atualizado: 2027-01-02
---

# RF-IA-TREINO-002 · servico-saude — Painel do treino em andamento

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-IA-TREINO-002](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/acompanhamento-de-treino/historias-de-usuario/README.md#rf-ia-treino-002--painel-do-treino-em-andamento) · capacidade `acompanhamento-de-treino` · visão do RF: [README](README.md) · fila: [_por-componente/servico-saude.md](../../_por-componente/servico-saude.md)

> Como membro no meio do treino, quero ver de relance o que fazer agora e registrar com um toque, para usar o celular por dois segundos entre uma série e outra.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2027-01-02-r31 (2027-01-02) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 1 publicados |

**Pronta.**

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-saude/` (gerado); rota base `/api/health`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-saude](../../../../04-componentes/servicos-cqrs/servico-saude/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `QRY-GetAssistantStart` | responde no `query-side` (projeção) | [GetAssistantStart.v1.json](../../../../codigo/contratos/agent/queries/GetAssistantStart.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-assistente.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-IA-TREINO-003` | **O painel é do app**, não do modelo: fica fixo acima do campo de mensagem, mostra a sessão em andamento (a mesma da tela de execução) e todo rótulo vem do catálogo de textos. Mostra: exercício, série atual e total, carga e repetições sugeridas (`RN-SAU-EXECUCAO-003`), andamento entre os exercícios e o tempo de treino. Para dependente, a faixa "Treino de {nome}" fica sempre visível (`RN-SAU-EXECUCAO-011`). |
| `RN-IA-TREINO-004` | **Uso com pouca atenção:** botões do painel com no mínimo 44 pontos de altura, e os de "−" e "+" com no mínimo 48; botão principal na largura do painel, com no mínimo 56 pontos de altura; nome do exercício com no mínimo 22 pontos, e carga e repetições com no mínimo 24; uma ação principal por vez; tela acesa enquanto o modo está aberto; com o teclado aberto, o painel recolhe para uma linha. No modo treino, o assistente responde com até duas frases curtas. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/acompanhamento-de-treino/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-AGENTE-USAB-001](../../../../02-requisitos-nao-funcionais/02-por-componente/api-agente/README.md), [RNF-AGENTE-DESEMP-002](../../../../02-requisitos-nao-funcionais/02-por-componente/api-agente/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0056](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0056-protocolo-de-conversa-por-eventos-e-cartoes-do-sistema.md) (aprovado), [ADR-0065](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0065-modo-treino-do-assistente-sobre-a-sessao-do-aparelho.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 O que o painel mostra | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-ia-treino-002.test.ts` |
| C02 Sempre à vista | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-ia-treino-002.test.ts` |
| C03 Alvos grandes | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-ia-treino-002.test.ts` |
| C04 Tela acesa | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-ia-treino-002.test.ts` |
| C05 Painel recolhido com o teclado | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-ia-treino-002.test.ts` |
| C06 Mesma sessão da tela de execução | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-ia-treino-002.test.ts` |
| C07 Treino de dependente | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/query-side/tests/rf-ia-treino-002.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-IA-TREINO-002] <título do cenário>`, para `grep -r RF-IA-TREINO-002 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-IA-TREINO-002.md](../../../../06-qualidade/validacoes/04-assistente-ia/acompanhamento-de-treino/RF-IA-TREINO-002.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-IA-TREINO-002 --componentes sau,agente,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `sau`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-IA-TREINO-002` | `7ecffd1f1d2fa4eb` |
| Cenário | `Alvos grandes` | `19c5d407cfe3a6cc` |
| Cenário | `Mesma sessão da tela de execução` | `7ab6891aa281360f` |
| Cenário | `O que o painel mostra` | `fccf73227d9f830b` |
| Cenário | `Painel recolhido com o teclado` | `527694aac4890e7e` |
| Cenário | `Sempre à vista` | `11ca4a84b2f8edd1` |
| Cenário | `Tela acesa` | `531cca0be630a844` |
| Cenário | `Treino de dependente` | `614c94c2f4835f17` |
| RN | `RN-IA-TREINO-003` | `4b1338cb2e81436d` |
| RN | `RN-IA-TREINO-004` | `c4da856885366517` |
| Contrato | `codigo/contratos/agent/queries/GetAssistantStart.v1.json` | `70fe5addee5e43aa` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-13 | criada | gerada a partir do RF aprovado |
| 2026-12-22 | base alterada | Contrato `codigo/contratos/agent/queries/GetAssistantStart.v1.json` (8a6e3a5b→70fe5add) |
| 2027-01-02 | base alterada | Cenário `Alvos grandes` (d688bd3a→19c5d407); RN `RN-IA-TREINO-004` (56b5ddfa→c4da8568) |
