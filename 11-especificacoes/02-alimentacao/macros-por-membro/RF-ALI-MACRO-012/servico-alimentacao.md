---
id: ESP-RF-ALI-MACRO-012-servico-alimentacao
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-ALI-MACRO-012
componente: servico-alimentacao
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/macros-por-membro/historias-de-usuario, 10-revisoes-de-requisitos/02-alimentacao]
afeta: [servico-alimentacao]
base: 984bd1a8141a6f62
atualizado: 2026-12-25
---

# RF-ALI-MACRO-012 · servico-alimentacao — Avisar quando a meta sugerida ficou antiga

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-ALI-MACRO-012](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/macros-por-membro/historias-de-usuario/README.md#rf-ali-macro-012--avisar-quando-a-meta-sugerida-ficou-antiga) · capacidade `macros-por-membro` · visão do RF: [README](README.md) · fila: [_por-componente/servico-alimentacao.md](../../_por-componente/servico-alimentacao.md)

> Como membro com meta calculada, quero saber quando meu peso mudou o bastante para refazer a conta, para a meta acompanhar o meu progresso.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-12-r07 (2026-12-13) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 2 publicados |
| Pré-requisito do componente | ⚠️ | Gerar o serviço com `node scripts/new-service.ts servico-alimentacao nutrition` em `codigo/servicos/servicos-cqrs` (ADR-0033); hoje só existe o README. |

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
| `QRY-GetMemberMacroTargets` | responde no `query-side` (projeção) | [GetMemberMacroTargets.v1.json](../../../../codigo/contratos/nutrition/queries/GetMemberMacroTargets.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-ALI-MACRO-016` | **Meta calculada envelhece:** quando o último peso registrado difere 2 kg ou mais do peso usado na última conta, a tela de metas avisa e oferece "Recalcular". A meta nunca muda sozinha. Meta manual não recebe aviso. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/macros-por-membro/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-PRIV-002](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md), [RNF-PRIV-004](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0018](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0018-contratos-cqrs-sobre-http-e-envelope-de-eventos.md) (aprovado), [ADR-0047](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0047-valores-nutricionais-medidas-e-valores-congelados.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Peso mudou | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-macro-012.test.ts` |
| C02 Meta manual | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/query-side/tests/rf-ali-macro-012.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-ALI-MACRO-012] <título do cenário>`, para `grep -r RF-ALI-MACRO-012 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-ALI-MACRO-012.md](../../../../06-qualidade/validacoes/02-alimentacao/macros-por-membro/RF-ALI-MACRO-012.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-ALI-MACRO-012 --componentes ali,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `ali`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-ALI-MACRO-012` | `9259f1a4cf7da24e` |
| Cenário | `Meta manual` | `3f5943efddb1c520` |
| Cenário | `Peso mudou` | `07babf2e82366254` |
| RN | `RN-ALI-MACRO-016` | `c5b2b1ccdf221676` |
| Contrato | `codigo/contratos/nutrition/queries/CalculateSuggestedMacroTargets.v1.json` | `eb4447c5bf9bb107` |
| Contrato | `codigo/contratos/nutrition/queries/GetMemberMacroTargets.v1.json` | `77fecef80bfbe2ce` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-12 | criada | gerada a partir do RF aprovado |
| 2026-12-12 | base alterada | Cenário `Peso mudou` (b0bfbc6e→07babf2e) |
| 2026-12-18 | base alterada; status em implementação → a atualizar | Contrato `codigo/contratos/nutrition/queries/CalculateSuggestedMacroTargets.v1.json` (13d445b3→12501878); Contrato `codigo/contratos/nutrition/queries/GetMemberMacroTargets.v1.json` (b3159f1a→3b992fee) |
| 2026-12-18 | status a atualizar → em implementação |  |
| 2026-12-18 | base alterada; status em implementação → a atualizar | Contrato `codigo/contratos/nutrition/queries/GetMemberMacroTargets.v1.json` (3b992fee→784dd1e8) |
| 2026-12-18 | status a atualizar → em implementação |  |
| 2026-12-23 | base alterada; status em implementação → a atualizar | Contrato `codigo/contratos/nutrition/queries/CalculateSuggestedMacroTargets.v1.json` (12501878→53bd35bc); Contrato `codigo/contratos/nutrition/queries/GetMemberMacroTargets.v1.json` (784dd1e8→886bd570) |
| 2026-12-24 | base alterada; status em implementação → a atualizar | Contrato `codigo/contratos/nutrition/queries/CalculateSuggestedMacroTargets.v1.json` (12501878→53bd35bc); Contrato `codigo/contratos/nutrition/queries/GetMemberMacroTargets.v1.json` (784dd1e8→886bd570) |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/nutrition/queries/GetMemberMacroTargets.v1.json` (886bd570→05ea85b3) |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/nutrition/queries/GetMemberMacroTargets.v1.json` (05ea85b3→77fecef8) |
| 2026-12-25 | status a atualizar → implementada |  |
| 2026-12-25 | base alterada; status implementada → a atualizar | Contrato `codigo/contratos/nutrition/queries/CalculateSuggestedMacroTargets.v1.json` (53bd35bc→eb4447c5) |
| 2026-12-25 | status a atualizar → implementada |  |
