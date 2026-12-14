---
id: ESP-RF-IDF-CONVITE-004-servico-identidade-familia
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-IDF-CONVITE-004
componente: servico-identidade-familia
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/convites/historias-de-usuario, 10-revisoes-de-requisitos/01-identidade-e-familia]
afeta: [servico-identidade-familia]
base: 9dad88f6ecb344f5
atualizado: 2026-12-09
---

# RF-IDF-CONVITE-004 · servico-identidade-familia — Abertura do link (app instalado ou não)

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-IDF-CONVITE-004](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/convites/historias-de-usuario/README.md#rf-idf-convite-004--abertura-do-link-decidido-em-2026-12-07-pq-021) · capacidade `convites` · visão do RF: [README](README.md) · fila: [_por-componente/servico-identidade-familia.md](../../_por-componente/servico-identidade-familia.md)

> Como convidado, quero que o link abra o app se eu já o tiver, ou me leve a instalá-lo ou a usar a versão web, para chegar ao convite sem me perder.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-08-r02 (2026-12-08) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 1 publicados |
| Pré-requisito do componente | ⚠️ | Gerar o serviço com `node scripts/new-service.ts servico-identidade-familia family` em `codigo/servicos/servicos-cqrs` (ADR-0033); hoje só existe o README. |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: IDF-P-02 |

**Pronta**, depois de tratar os avisos ⚠️ acima.

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-identidade-familia/` (gerado); rota base `/api/family`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-identidade-familia](../../../../04-componentes/servicos-cqrs/servico-identidade-familia/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `QRY-GetInvitePreview` | responde no `query-side` (projeção) | [GetInvitePreview.v1.json](../../../../codigo/contratos/family/queries/GetInvitePreview.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-IDF-CONVITE-006` | O link tem o formato `https://my-family-pal.com/invite/{token}` em produção (`https://dev.my-family-pal.com/invite/{token}` em dev). O token é opaco, aleatório, não adivinhável e não contém dados pessoais nem da família. Requisitos de entropia e de limite de tentativas: `02-requisitos-nao-funcionais/01-sistema/seguranca`. |
| `RN-IDF-CONVITE-018` | Abertura do link: com o app instalado (Android e iOS), o link abre o app na tela de aceite. Sem app, abre uma página web com o resumo do convite, o botão da loja e "Continuar no navegador" (web-app). Recuperar o convite depois da instalação é desejável quando a plataforma permitir. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/convites/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-ANDROID-COMPAT-002](../../../../02-requisitos-nao-funcionais/02-por-componente/app-android/README.md), [RNF-IOS-COMPAT-002](../../../../02-requisitos-nao-funcionais/02-por-componente/app-ios/README.md), [RNF-LANDING-COMPAT-001](../../../../02-requisitos-nao-funcionais/02-por-componente/landing-page/README.md), [RNF-SEG-014](../../../../02-requisitos-nao-funcionais/01-sistema/seguranca/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0003](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0003-dominio-e-roteamento-por-path.md) (aprovado), [ADR-0023](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0023-convites-por-link-universal-e-deferred-deep-link.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 App instalado | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-idf-convite-004.test.ts` |
| C02 App não instalado em celular | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-idf-convite-004.test.ts` |
| C03 Convite preservado após instalar (decidido em 2026-12-07, PQ-021) | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-idf-convite-004.test.ts` |
| C04 O link funciona em qualquer ambiente | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-idf-convite-004.test.ts` |
| C05 App de outro ambiente instalado | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-idf-convite-004.test.ts` |
| C06 Continuar no navegador ou link aberto no computador | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/query-side/tests/rf-idf-convite-004.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-IDF-CONVITE-004] <título do cenário>`, para `grep -r RF-IDF-CONVITE-004 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-IDF-CONVITE-004.md](../../../../06-qualidade/validacoes/01-identidade-e-familia/convites/RF-IDF-CONVITE-004.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-IDF-CONVITE-004 --componentes id-fam,and,ios,land`. Cada componente preenche as próprias linhas (`Componente` = `id-fam`), acrescenta a execução e, no fim, `revalidar` e `indice 01-identidade-e-familia --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-IDF-CONVITE-004` | `0c9959a223ba99e3` |
| Cenário | `App de outro ambiente instalado` | `5f659ad766dd9694` |
| Cenário | `App instalado` | `f6f72fbdcfb514a2` |
| Cenário | `App não instalado em celular` | `14681ca03d98f242` |
| Cenário | `Continuar no navegador ou link aberto no computador` | `57a17c8ebb1f94cb` |
| Cenário | `Convite preservado após instalar (decidido em 2026-12-07, PQ-021)` | `03e9ad4dc22c5223` |
| Cenário | `O link funciona em qualquer ambiente` | `7e01ce8e9bd549e7` |
| RN | `RN-IDF-CONVITE-006` | `731fdeb4cbf85be1` |
| RN | `RN-IDF-CONVITE-018` | `4e2b9fc8e8eabb51` |
| Contrato | `codigo/contratos/family/queries/GetInvitePreview.v1.json` | `80234b6d0ef06489` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-08 | criada | gerada a partir do RF aprovado |
| 2026-12-09 | status a fazer → em implementação |  |
| 2026-12-09 | status em implementação → em implementação |  |
| 2026-12-09 | status em implementação → implementada |  |
