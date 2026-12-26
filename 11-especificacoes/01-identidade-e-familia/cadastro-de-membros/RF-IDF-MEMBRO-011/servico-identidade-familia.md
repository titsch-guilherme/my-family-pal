---
id: ESP-RF-IDF-MEMBRO-011-servico-identidade-familia
status: a atualizar   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: thread de configuração do 01
rf: RF-IDF-MEMBRO-011
componente: servico-identidade-familia
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/cadastro-de-membros/historias-de-usuario, 10-revisoes-de-requisitos/01-identidade-e-familia]
afeta: [servico-identidade-familia]
base: c91f43f61e3df5df
atualizado: 2026-12-26
---

# RF-IDF-MEMBRO-011 · servico-identidade-familia — Idioma do app escolhido pelo usuário

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-IDF-MEMBRO-011](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/cadastro-de-membros/historias-de-usuario/README.md#rf-idf-membro-011--idioma-do-app-escolhido-pelo-usuário) · capacidade `cadastro-de-membros` · visão do RF: [README](README.md) · fila: [_por-componente/servico-identidade-familia.md](../../_por-componente/servico-identidade-familia.md)

> Como usuário, quero escolher o idioma do app independente do idioma do aparelho, para usar o app em português num celular em inglês, ou o contrário.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-17-r28 (2026-12-18) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 2 publicados |
| Pré-requisito do componente | ⚠️ | Gerar o serviço com `node scripts/new-service.ts servico-identidade-familia family` em `codigo/servicos/servicos-cqrs` (ADR-0033); hoje só existe o README. |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: IDF-P-26, IDF-P-28, IDF-P-29 |

**Pronta**, depois de tratar os avisos ⚠️ acima.

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-identidade-familia/` (gerado); rota base `/api/family`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-identidade-familia](../../../../04-componentes/servicos-cqrs/servico-identidade-familia/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-UpdateMyPreferences` | trata no `command-side` (handler + agregado + outbox) | [UpdateMyPreferences.v1.json](../../../../codigo/contratos/family/commands/UpdateMyPreferences.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md) |
| `QRY-GetMyPreferences` | responde no `query-side` (projeção) | [GetMyPreferences.v1.json](../../../../codigo/contratos/family/queries/GetMyPreferences.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-IDF-MEMBRO-015` | **Idioma do app**: `en-US`, `pt-BR` ou "Idioma do sistema" (padrão). Com "Idioma do sistema", vale o idioma do aparelho ou do navegador se for um dos dois, e `en-US` nos outros casos. A escolha muda textos, datas, números e o início da semana (`RNF-I18N-003`). É da conta (ADR-0082, campo `language`, `null` = idioma do sistema) e vale em todos os aparelhos em que a pessoa não fez outra escolha local (ver `RN-IDF-MEMBRO-016`). O assistente responde no idioma escolhido, salvo se a pessoa escrever noutro (`RNF-I18N-005`), e muda o idioma da conta a pedido, como a tela (IDF-P-29). A escolha fica na tela **Preferências**, aberta pelo próprio perfil do adulto ou pela aba Família do dependente com conta vinculada (IDF-P-25, IDF-P-28). |
| `RN-IDF-MEMBRO-016` | **Idioma em cada plataforma**: no **web-app**, a escolha é feita no app e aplicada na hora. No **Android**, a escolha é feita no app e aplicada com o idioma por app do sistema (`LocaleManager`, `locales_config`), o mesmo que aparece em Configurações > Apps; uma troca feita lá também é enviada à conta. No **iPhone**, a Apple só deixa trocar o idioma de um app nos Ajustes do sistema: "Idioma" mostra o idioma atual e abre os Ajustes na página do app; o app envia à conta o idioma que estiver valendo, e não aplica sozinho o idioma da conta. Ao entrar num aparelho Android ou no web sem escolha própria, vale o idioma da conta. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/cadastro-de-membros/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-I18N-001](../../../../02-requisitos-nao-funcionais/01-sistema/internacionalizacao/README.md), [RNF-I18N-003](../../../../02-requisitos-nao-funcionais/01-sistema/internacionalizacao/README.md), [RNF-I18N-005](../../../../02-requisitos-nao-funcionais/01-sistema/internacionalizacao/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0070](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0070-preferencias-do-membro-no-servidor.md) (aprovado), [ADR-0082](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0082-idioma-e-unidades-nas-preferencias-do-membro.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Padrão é o idioma do sistema | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-membro-011.test.ts` |
| C02 Escolher o idioma no Android e no web | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-membro-011.test.ts` |
| C03 Escolher o idioma no iPhone | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-membro-011.test.ts` |
| C04 Escolha vale nos outros aparelhos que não têm escolha própria | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-membro-011.test.ts` |
| C05 Voltar ao idioma do sistema | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-membro-011.test.ts` |
| C06 Assistente responde no idioma escolhido | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-membro-011.test.ts` |
| C07 Dependente com conta vinculada escolhe o próprio idioma | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-membro-011.test.ts` |
| C08 Assistente muda o idioma a pedido | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-membro-011.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-IDF-MEMBRO-011] <título do cenário>`, para `grep -r RF-IDF-MEMBRO-011 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-IDF-MEMBRO-011.md](../../../../06-qualidade/validacoes/01-identidade-e-familia/cadastro-de-membros/RF-IDF-MEMBRO-011.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-IDF-MEMBRO-011 --componentes id-fam,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `id-fam`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-IDF-MEMBRO-011` | `a7aee0c97de9ef4e` |
| Cenário | `Assistente muda o idioma a pedido` | `9192889151183525` |
| Cenário | `Assistente responde no idioma escolhido` | `91d4c3f72f4e1d5f` |
| Cenário | `Dependente com conta vinculada escolhe o próprio idioma` | `2a8bb309aeb916d5` |
| Cenário | `Escolha vale nos outros aparelhos que não têm escolha própria` | `9276ca6ebb0f0fac` |
| Cenário | `Escolher o idioma no Android e no web` | `3d832b4545ecd543` |
| Cenário | `Escolher o idioma no iPhone` | `912aa0f2baed2576` |
| Cenário | `Padrão é o idioma do sistema` | `5c31e499bcf68f89` |
| Cenário | `Voltar ao idioma do sistema` | `e437db25d22eaf34` |
| RN | `RN-IDF-MEMBRO-015` | `2db7758faccaba07` |
| RN | `RN-IDF-MEMBRO-016` | `497c86e35228a8f0` |
| Contrato | `codigo/contratos/family/commands/UpdateMyPreferences.v1.json` | `8979ca1e48523433` |
| Contrato | `codigo/contratos/family/queries/GetMyPreferences.v1.json` | `e530b3b11ebce126` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-17 | criada | gerada a partir do RF aprovado |
| 2026-12-18 | status a fazer → implementada | thread de configuração do 01 |
| 2026-12-18 | base alterada; status implementada → a atualizar | Contrato `codigo/contratos/family/commands/UpdateMyPreferences.v1.json` (90f17324→0064ea24); Contrato `codigo/contratos/family/queries/GetMyPreferences.v1.json` (8326bd9e→9ec3e07a) |
| 2026-12-19 | base alterada | Contrato `codigo/contratos/family/queries/GetMyPreferences.v1.json` (9ec3e07a→63000250) |
| 2026-12-23 | base alterada | Contrato `codigo/contratos/family/commands/UpdateMyPreferences.v1.json` (0064ea24→8430c174); Contrato `codigo/contratos/family/queries/GetMyPreferences.v1.json` (63000250→f599c32f) |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/family/commands/UpdateMyPreferences.v1.json` (8430c174→329a359e); Contrato `codigo/contratos/family/queries/GetMyPreferences.v1.json` (f599c32f→722503cf) |
| 2026-12-26 | base alterada | Contrato `codigo/contratos/family/commands/UpdateMyPreferences.v1.json` (329a359e→8979ca1e); Contrato `codigo/contratos/family/queries/GetMyPreferences.v1.json` (722503cf→e530b3b1) |
