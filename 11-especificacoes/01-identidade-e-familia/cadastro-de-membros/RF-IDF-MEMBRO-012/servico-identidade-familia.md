---
id: ESP-RF-IDF-MEMBRO-012-servico-identidade-familia
status: a atualizar   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: thread de configuração do 01
rf: RF-IDF-MEMBRO-012
componente: servico-identidade-familia
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/cadastro-de-membros/historias-de-usuario, 10-revisoes-de-requisitos/01-identidade-e-familia]
afeta: [servico-identidade-familia]
base: b4ee3bc7fc80f429
atualizado: 2026-12-26
---

# RF-IDF-MEMBRO-012 · servico-identidade-familia — Unidades de medida do usuário (modos simples e granular)

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-IDF-MEMBRO-012](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/cadastro-de-membros/historias-de-usuario/README.md#rf-idf-membro-012--unidades-de-medida-do-usuário) · capacidade `cadastro-de-membros` · visão do RF: [README](README.md) · fila: [_por-componente/servico-identidade-familia.md](../../_por-componente/servico-identidade-familia.md)

> Como usuário, quero escolher em que unidades vejo e registro pesos, medidas, cargas e alimentos, para usar as unidades a que estou acostumado em cada coisa. Exemplo do responsável: mora nos EUA e é brasileiro; mede o corpo em cm e o peso em kg, mas registra as cargas da academia em lb.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-19-r30 (2026-12-19) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 2 publicados |
| Pré-requisito do componente | ⚠️ | Gerar o serviço com `node scripts/new-service.ts servico-identidade-familia family` em `codigo/servicos/servicos-cqrs` (ADR-0033); hoje só existe o README. |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: IDF-P-27, IDF-P-29 |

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
| `RN-IDF-MEMBRO-017` | **Grupos de unidades** (o que a preferência controla): **Peso corporal** (kg ou lb), **Medidas do corpo** (cm ou in; inclui altura, em ft e in no imperial), **Carga dos treinos** (kg ou lb) e **Alimentos** (g e ml, ou oz e fl oz). Energia fica sempre em kcal; dobras cutâneas ficam sempre em mm. |
| `RN-IDF-MEMBRO-018` | **Modos**: **simples**, com dois sistemas, "Imperial (EUA)" (lb, in, lb, oz) e "Internacional" (kg, cm, kg, g); e **granular**, com uma unidade por grupo. O padrão de quem nunca escolheu segue o idioma do app: Imperial em en-US e Internacional em pt-BR (PQ-206). Escolher um sistema simples sobrescreve os quatro grupos. A preferência é da conta (ADR-0082, campo `units`, `null` = padrão do idioma) e vale em todos os aparelhos; vale para tudo o que a pessoa vê e registra, inclusive os dados de outros membros. |
| `RN-IDF-MEMBRO-019` | **Conversão só na apresentação** (`RNF-I18N-008`): os serviços guardam e trafegam só em SI (kg, cm, g, ml, kcal); os apps convertem ao mostrar e ao receber. Valores convertidos para SI guardam duas casas decimais (carga: `EXE-10`, `DEC-525`). A tela mostra até duas casas em kg, cm, g e ml, e até **uma** em lb, in, oz e fl oz, sem zeros à direita: assim o valor digitado volta igual (DEC-647). Fatores: 1 lb = 0,45359237 kg; 1 in = 2,54 cm; 1 oz = 28,349523125 g; 1 fl oz = 29,5735295625 ml. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/cadastro-de-membros/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-I18N-008](../../../../02-requisitos-nao-funcionais/01-sistema/internacionalizacao/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0070](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0070-preferencias-do-membro-no-servidor.md) (aprovado), [ADR-0082](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0082-idioma-e-unidades-nas-preferencias-do-membro.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Padrão segue o idioma | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-membro-012.test.ts` |
| C02 Modo simples | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-membro-012.test.ts` |
| C03 Modo granular | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-membro-012.test.ts` |
| C04 Mudar a unidade não muda o valor guardado | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-membro-012.test.ts` |
| C05 Ida e volta sem perda | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-membro-012.test.ts` |
| C06 Unidade vale para os dados de outros membros | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-membro-012.test.ts` |
| C07 Assistente muda as unidades a pedido | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-membro-012.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-IDF-MEMBRO-012] <título do cenário>`, para `grep -r RF-IDF-MEMBRO-012 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-IDF-MEMBRO-012.md](../../../../06-qualidade/validacoes/01-identidade-e-familia/cadastro-de-membros/RF-IDF-MEMBRO-012.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-IDF-MEMBRO-012 --componentes id-fam,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `id-fam`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-IDF-MEMBRO-012` | `8ff5e715b5d9d536` |
| Cenário | `Assistente muda as unidades a pedido` | `e15dd82e1820efbb` |
| Cenário | `Ida e volta sem perda` | `94d5ca9b3fcea32e` |
| Cenário | `Modo granular` | `3a16bdaa22fac574` |
| Cenário | `Modo simples` | `ce3fc2faf959c60e` |
| Cenário | `Mudar a unidade não muda o valor guardado` | `160798b7f24a3211` |
| Cenário | `Padrão segue o idioma` | `c1d5d41e6e7ffbbb` |
| Cenário | `Unidade vale para os dados de outros membros` | `4059886f80214748` |
| RN | `RN-IDF-MEMBRO-017` | `dfe5db9bc64db617` |
| RN | `RN-IDF-MEMBRO-018` | `73b1eb3e62d71374` |
| RN | `RN-IDF-MEMBRO-019` | `6c0915f9aadde042` |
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
| 2026-12-19 | base alterada | Cenário `Mudar a unidade não muda o valor guardado` (950cab37→160798b7); RN `RN-IDF-MEMBRO-019` (4acaa53a→6c0915f9) |
| 2026-12-19 | base alterada | Contrato `codigo/contratos/family/queries/GetMyPreferences.v1.json` (9ec3e07a→63000250) |
| 2026-12-23 | base alterada | Contrato `codigo/contratos/family/commands/UpdateMyPreferences.v1.json` (0064ea24→8430c174); Contrato `codigo/contratos/family/queries/GetMyPreferences.v1.json` (63000250→f599c32f) |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/family/commands/UpdateMyPreferences.v1.json` (8430c174→329a359e); Contrato `codigo/contratos/family/queries/GetMyPreferences.v1.json` (f599c32f→722503cf) |
| 2026-12-26 | base alterada | Contrato `codigo/contratos/family/commands/UpdateMyPreferences.v1.json` (329a359e→8979ca1e); Contrato `codigo/contratos/family/queries/GetMyPreferences.v1.json` (722503cf→e530b3b1) |
