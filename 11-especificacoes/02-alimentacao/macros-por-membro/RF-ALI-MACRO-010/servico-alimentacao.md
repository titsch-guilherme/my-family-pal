---
id: ESP-RF-ALI-MACRO-010-servico-alimentacao
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-ALI-MACRO-010
componente: servico-alimentacao
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/macros-por-membro/historias-de-usuario, 10-revisoes-de-requisitos/02-alimentacao]
afeta: [servico-alimentacao]
base: 9b0170e64e025826
atualizado: 2026-12-25
---

# RF-ALI-MACRO-010 · servico-alimentacao — Calcular uma meta sugerida a partir do objetivo de peso

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-ALI-MACRO-010](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/macros-por-membro/historias-de-usuario/README.md#rf-ali-macro-010--calcular-uma-meta-sugerida-a-partir-do-objetivo-de-peso) · capacidade `macros-por-membro` · visão do RF: [README](README.md) · fila: [_por-componente/servico-alimentacao.md](../../_por-componente/servico-alimentacao.md)

> Como membro adulto, quero que o app sugira minhas calorias e macros a partir do meu objetivo de peso, para começar com um número razoável sem saber a conta.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-12-r02 (2026-12-12) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 1 publicados |
| Pré-requisito do componente | ⚠️ | Gerar o serviço com `node scripts/new-service.ts servico-alimentacao nutrition` em `codigo/servicos/servicos-cqrs` (ADR-0033); hoje só existe o README. |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: ALI-P-24 |

**Pronta**, depois de tratar os avisos ⚠️ acima.

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-alimentacao/` (gerado); rota base `/api/nutrition`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-alimentacao](../../../../04-componentes/servicos-cqrs/servico-alimentacao/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `QRY-CalculateSuggestedMacroTargets` | responde no `query-side` (projeção) | [CalculateSuggestedMacroTargets.v1.json](../../../../codigo/contratos/nutrition/queries/CalculateSuggestedMacroTargets.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-ALI-MACRO-004` | O app não valida metas do ponto de vista nutricional e **nunca calcula nem sugere metas de dependentes**. Para adultos, a única exceção é a meta sugerida de `RF-ALI-MACRO-010`, que a pessoa revisa e aceita (decidido em 2026-12-12, ALI-P-24). Exibe o aviso de que não substitui profissional de saúde na primeira definição, na edição e em toda sugestão calculada. |
| `RN-ALI-MACRO-013` | **Meta sugerida (só adultos):** gasto em repouso **informado pela pessoa** (por exemplo, de um exame ou de um profissional) ou, sem ele, **calculado** pela fórmula de Mifflin-St Jeor (peso, altura, idade e sexo); o gasto em repouso é multiplicado pelo fator do nível de atividade física semanal; ajuste diário = ritmo semanal em kg (% do peso atual × peso) × 7.700 kcal ÷ 7 (decidido em 2026-12-12, revisão r01 do 02, ALI-P-15) (subtraído para perder, somado para ganhar, zero para manter); resultado arredondado a 10 kcal, nunca abaixo do **piso** do sexo informado; distribuição padrão do objetivo. Fórmula, fatores, ritmos, piso e distribuições ficam no artefato `_artefatos/catalogo-de-objetivos-nutricionais`. A tela mostra a conta em linguagem simples. |
| `RN-ALI-MACRO-014` | **Objetivo e pesos vêm do módulo Saúde:** o peso atual é o último registro de peso (`RF-SAU-PROGRESSO-*`); se não houver, o valor informado no cálculo vira um registro de progresso. O alvo é o do objetivo de peso ativo (`RN-SAU-OBJETIVO-002`); se não houver, o alvo informado cria esse objetivo. "Perder" exige alvo menor que o peso atual; "Ganhar", maior. Ritmos aceitos, para perder e para ganhar: **0,5% a 1% do peso atual por semana** (0,5%, 0,75% e 1%, com 0,5% marcado como recomendado), mostrados também em kg (decidido em 2026-12-12, revisão r01 do 02, ALI-P-15). |
| `RN-ALI-MACRO-015` | **Dados pessoais para a conta** (altura, sexo, data de nascimento e nível de atividade; o gasto em repouso, se a pessoa preferir informar) só são pedidos quando a pessoa abre o cálculo, com a explicação de para que servem, e ficam no perfil de saúde do membro (casa a definir: (decidido em 2026-12-12, ALI-P-25); divergência `DIV-012` com `RN-IDF-MEMBRO-009`). Quem informa o gasto em repouso não precisa de altura, sexo nem data de nascimento; sem nenhum dos dois caminhos, o cálculo não é feito; a meta manual continua disponível. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/macros-por-membro/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-PRIV-002](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md), [RNF-PRIV-004](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0018](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0018-contratos-cqrs-sobre-http-e-envelope-de-eventos.md) (aprovado), [ADR-0047](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0047-valores-nutricionais-medidas-e-valores-congelados.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Perder peso | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-macro-010.test.ts` |
| C02 Usar a sugestão | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-macro-010.test.ts` |
| C03 Objetivo de peso já existe | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-macro-010.test.ts` |
| C04 Gasto em repouso informado (decidido em 2026-12-12, revisão r01 do 02, ALI-P-15) | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-macro-010.test.ts` |
| C05 Ritmos aceitos | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-macro-010.test.ts` |
| C06 Manter o peso | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-macro-010.test.ts` |
| C07 Piso de segurança | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-macro-010.test.ts` |
| C08 Falta altura, sexo ou idade | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-macro-010.test.ts` |
| C09 Dependente | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-macro-010.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-ALI-MACRO-010] <título do cenário>`, para `grep -r RF-ALI-MACRO-010 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-ALI-MACRO-010.md](../../../../06-qualidade/validacoes/02-alimentacao/macros-por-membro/RF-ALI-MACRO-010.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-ALI-MACRO-010 --componentes ali,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `ali`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-ALI-MACRO-010` | `fb0fa12e975a8c9f` |
| Cenário | `Dependente` | `c553654a519da5c9` |
| Cenário | `Falta altura, sexo ou idade` | `f0dbb4f1abe1986b` |
| Cenário | `Gasto em repouso informado (decidido em 2026-12-12, revisão r01 do 02, ALI-P-15)` | `c4539f271c639e61` |
| Cenário | `Manter o peso` | `943a4253fc270198` |
| Cenário | `Objetivo de peso já existe` | `b1112384288d3409` |
| Cenário | `Perder peso` | `44fbbfdb7a5042b2` |
| Cenário | `Piso de segurança` | `9716a8e3d99b3d40` |
| Cenário | `Ritmos aceitos` | `0b234707ae567402` |
| Cenário | `Usar a sugestão` | `442c55ccc488c9cc` |
| RN | `RN-ALI-MACRO-004` | `b4d3843b8172995b` |
| RN | `RN-ALI-MACRO-013` | `3dfe502e8c5d33f6` |
| RN | `RN-ALI-MACRO-014` | `d9b3e0316d33c42f` |
| RN | `RN-ALI-MACRO-015` | `7513b4dad4c9515c` |
| Contrato | `codigo/contratos/nutrition/queries/CalculateSuggestedMacroTargets.v1.json` | `eb4447c5bf9bb107` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-12 | criada | gerada a partir do RF aprovado |
| 2026-12-18 | base alterada; status em implementação → a atualizar | Contrato `codigo/contratos/nutrition/queries/CalculateSuggestedMacroTargets.v1.json` (13d445b3→12501878) |
| 2026-12-18 | status a atualizar → em implementação |  |
| 2026-12-23 | base alterada; status em implementação → a atualizar | Contrato `codigo/contratos/nutrition/queries/CalculateSuggestedMacroTargets.v1.json` (12501878→53bd35bc) |
| 2026-12-24 | base alterada; status em implementação → a atualizar | Contrato `codigo/contratos/nutrition/queries/CalculateSuggestedMacroTargets.v1.json` (12501878→53bd35bc) |
| 2026-12-25 | status a atualizar → implementada |  |
| 2026-12-25 | base alterada; status implementada → a atualizar | Contrato `codigo/contratos/nutrition/queries/CalculateSuggestedMacroTargets.v1.json` (53bd35bc→eb4447c5) |
| 2026-12-25 | status a atualizar → implementada |  |
