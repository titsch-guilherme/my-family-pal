---
id: ESP-RF-BKO-ACESSO-005-servico-backoffice
status: em implementação   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-BKO-ACESSO-005
componente: servico-backoffice
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/acesso-de-operadores/historias-de-usuario, 10-revisoes-de-requisitos/05-backoffice]
afeta: [servico-backoffice]
base: 23f3089b6174ff84
atualizado: 2026-12-24
---

# RF-BKO-ACESSO-005 · servico-backoffice — Sessão com prazo e saída

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-BKO-ACESSO-005](../../../../01-requisitos-funcionais/05-backoffice/capacidades/acesso-de-operadores/historias-de-usuario/README.md#rf-bko-acesso-005--sessão-com-prazo-e-saída) · capacidade `acesso-de-operadores` · visão do RF: [README](README.md) · fila: [_por-componente/servico-backoffice.md](../../_por-componente/servico-backoffice.md)

> Como operador, quero que minha sessão expire sozinha, para não deixar acesso aberto.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-13-r01 (2026-12-13) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 1 publicados |

**Pronta.**

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-backoffice/` (gerado); rota base `/api/backoffice`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-backoffice](../../../../04-componentes/servicos-cqrs/servico-backoffice/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-AdminSignOutEverywhere` | trata no `command-side` (handler + agregado + outbox) | [AdminSignOutEverywhere.v1.json](../../../../codigo/contratos/backoffice/admin/commands/AdminSignOutEverywhere.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-BKO-ACESSO-004` | **Prazos:** token de acesso de 15 minutos no frontend e de 60 minutos na API e no MCP; sessão máxima de 8 horas em qualquer canal; o frontend sai depois de 30 minutos sem uso. "Sair de todos os aparelhos e clientes" revoga todos os tokens de renovação do operador. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/05-backoffice/capacidades/acesso-de-operadores/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-SEG-004](../../../../02-requisitos-nao-funcionais/01-sistema/seguranca/README.md), [RNF-ADMIN-SEG-001](../../../../02-requisitos-nao-funcionais/02-por-componente/web-admin-app/README.md), [RNF-ADMIN-SEG-005](../../../../02-requisitos-nao-funcionais/02-por-componente/web-admin-app/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0015](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0015-identidade-cognito-com-google-federado.md) (aprovado), [ADR-0060](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0060-identidade-dos-operadores-sso-passkey-e-mfa.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Ociosidade | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-backoffice/command-side/tests/rf-bko-acesso-005.test.ts` |
| C02 Prazo máximo | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-backoffice/command-side/tests/rf-bko-acesso-005.test.ts` |
| C03 Sair | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-backoffice/command-side/tests/rf-bko-acesso-005.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-BKO-ACESSO-005] <título do cenário>`, para `grep -r RF-BKO-ACESSO-005 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-BKO-ACESSO-005.md](../../../../06-qualidade/validacoes/05-backoffice/acesso-de-operadores/RF-BKO-ACESSO-005.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-BKO-ACESSO-005 --componentes bko,admin`. Cada componente preenche as próprias linhas (`Componente` = `bko`), acrescenta a execução e, no fim, `revalidar` e `indice 05-backoffice --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-BKO-ACESSO-005` | `c5ca3b956091ea66` |
| Cenário | `Ociosidade` | `72c7ab586c93bc2e` |
| Cenário | `Prazo máximo` | `373b46219c79c3cd` |
| Cenário | `Sair` | `eec7170ef6efa2bb` |
| RN | `RN-BKO-ACESSO-004` | `ded9952d2d832281` |
| Contrato | `codigo/contratos/backoffice/admin/commands/AdminSignOutEverywhere.v1.json` | `b4e369421d71e638` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-24 | criada | gerada a partir do RF aprovado |
| 2026-12-24 | status a fazer → em implementação |  |
