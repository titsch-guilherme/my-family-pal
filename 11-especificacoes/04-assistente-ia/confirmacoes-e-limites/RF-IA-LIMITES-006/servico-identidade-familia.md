---
id: ESP-RF-IA-LIMITES-006-servico-identidade-familia
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: bloqueada   # gerado
responsavel: 
rf: RF-IA-LIMITES-006
componente: servico-identidade-familia
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/confirmacoes-e-limites/historias-de-usuario, 10-revisoes-de-requisitos/04-assistente-ia]
afeta: [servico-identidade-familia]
base: c7020bdc27fcb8bb
atualizado: 2026-12-13
---

# RF-IA-LIMITES-006 · servico-identidade-familia — Ações em nome de dependente só pelo responsável

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-IA-LIMITES-006](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/confirmacoes-e-limites/historias-de-usuario/README.md#rf-ia-limites-006--ações-em-nome-de-dependente-só-pelo-responsável) · capacidade `confirmacoes-e-limites` · visão do RF: [README](README.md) · fila: [_por-componente/servico-identidade-familia.md](../../_por-componente/servico-identidade-familia.md)

> Como responsável, quero ser o único a agir sobre os dados do dependente pelo assistente, para manter a gestão que tenho na interface.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ⛔ | aprovado e alterado depois |
| Auditoria de prontidão do RF | ⛔ | Requisito aprovado: aprovado em 2026-12-13-r02 e alterado depois: aprovação invalidada; `reabrir --propagar` volta o status (doc: `aprovado`). |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: IA-P-03 |

**Bloqueada:** resolva os itens ⛔ antes de começar.

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-identidade-familia/` (gerado); rota base `/api/family`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-identidade-familia](../../../../04-componentes/servicos-cqrs/servico-identidade-familia/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

Sem contrato próprio. Matriz: —.

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-IA-LIMITES-008` | Ação com membro-alvo dependente só é executada se o usuário do chat for responsável por ele, pela regra do módulo dono do dado: todo adulto no módulo 02 (`RN-ALI-DIARIO-008`), os administradores nos módulos 01 e 03 (`RN-IDF-MEMBRO-004`), até o alinhamento da `DIV-015`. O assistente não tem regra própria: quem decide é o serviço. O dependente com conta vinculada age só sobre si, dentro de `RN-IDF-MEMBRO-007`. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/confirmacoes-e-limites/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-AGENTE-SEG-009](../../../../02-requisitos-nao-funcionais/02-por-componente/api-agente/seguranca-do-agente/README.md), [RNF-PRIV-003](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0017](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0017-assistente-com-capacidades-do-usuario.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Nível | Teste esperado |
|---|---|---|---|
| C01 Responsável | cobre | unidade + integração | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-ia-limites-006.test.ts` |
| C02 Outro adulto da família (revisto em 2026-12-13, DIV-015) | cobre | unidade + integração | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-ia-limites-006.test.ts` |
| C03 Quem não é responsável | cobre | unidade + integração | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-ia-limites-006.test.ts` |
| C04 O próprio dependente com conta vinculada (decidido em 2026-12-07, PQ-026; revisto em 2026-12-08) | cobre | unidade + integração | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-ia-limites-006.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-IA-LIMITES-006] <título do cenário>`, para `grep -r RF-IA-LIMITES-006 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** `06-qualidade/validacoes/04-assistente-ia/confirmacoes-e-limites/RF-IA-LIMITES-006.md` (ainda não criado). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-IA-LIMITES-006 --componentes id-fam,agente`. Cada componente preenche as próprias linhas (`Componente` = `id-fam`), acrescenta a execução e, no fim, `revalidar` e `indice 04-assistente-ia --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-IA-LIMITES-006` | `c2252cc30cbd5958` |
| Cenário | `O próprio dependente com conta vinculada (decidido em 2026-12-07, PQ-026; revisto em 2026-12-08)` | `a0d728eda0e53fe2` |
| Cenário | `Outro adulto da família (revisto em 2026-12-13, DIV-015)` | `279c3b77ec2fba0c` |
| Cenário | `Quem não é responsável` | `b9c94c2bbc0a4d06` |
| Cenário | `Responsável` | `1ee94fd7ded8d0c6` |
| RN | `RN-IA-LIMITES-008` | `081fb7c5065950a5` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-12 | criada | gerada a partir do RF aprovado |
| 2026-12-13 | base alterada | RF `RF-IA-LIMITES-006` (6a8ea7f1→c2252cc3) |
| 2026-12-13 | base alterada | Cenário `Outro adulto da família (revisto em 2026-12-13, DIV-015)` (novo); Cenário `Quem não é responsável` (416e9e1f→b9c94c2b) |
