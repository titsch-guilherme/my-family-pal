---
id: ESP-RF-IDF-SOBRE-003-servico-identidade-familia
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: bloqueada   # gerado
responsavel: 
rf: RF-IDF-SOBRE-003
componente: servico-identidade-familia
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/sobre-o-app/historias-de-usuario, 10-revisoes-de-requisitos/01-identidade-e-familia]
afeta: [servico-identidade-familia]
base: 442e5f23a1f66373
atualizado: 2026-12-13
---

# RF-IDF-SOBRE-003 · servico-identidade-familia — Termos de Uso e Política de Privacidade a partir do app

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-IDF-SOBRE-003](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/sobre-o-app/historias-de-usuario/README.md#rf-idf-sobre-003--termos-de-uso-e-política-de-privacidade-a-partir-do-app) · capacidade `sobre-o-app` · visão do RF: [README](README.md) · fila: [_por-componente/servico-identidade-familia.md](../../_por-componente/servico-identidade-familia.md)

> Como usuário, quero reler os Termos de Uso e a Política de Privacidade quando quiser, para saber o que aceitei e quais são os meus direitos.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-13-r13 (2026-12-13) |
| Auditoria de prontidão do RF | ⛔ | Componentes aprovados: NavigationRail (alterado depois da aprovação) |
| Pré-requisito do componente | ⚠️ | Gerar o serviço com `node scripts/new-service.ts servico-identidade-familia family` em `codigo/servicos/servicos-cqrs` (ADR-0033); hoje só existe o README. |

**Bloqueada:** resolva os itens ⛔ antes de começar.

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-identidade-familia/` (gerado); rota base `/api/family`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-identidade-familia](../../../../04-componentes/servicos-cqrs/servico-identidade-familia/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

Sem contrato próprio. Matriz: — (versão aceita de RN-IDF-AUTH-011).

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-IDF-SOBRE-003` | Os Termos de Uso e a Política de Privacidade **não** têm cópia no app: o app abre as páginas públicas da landing (`/terms/`, `/privacy/`) no domínio do ambiente do app e no idioma do app (en-US sem prefixo, pt-BR com `/pt-br/`), pelos endereços estáveis de `RF-LND-LEGAL-005`. Nos apps, abre na aba do navegador do sistema (Custom Tab no Android, `SFSafariViewController` no iOS); no web-app, numa nova aba. |
| `RN-IDF-SOBRE-004` | Ao lado de cada documento, a tela mostra a versão e a data que **a pessoa** aceitou (`RN-IDF-AUTH-011`), não a versão vigente. Uma versão vigente ainda não aceita é tratada pelo aceite de `RF-IDF-AUTH-011`, que vem antes. |
| `RN-IDF-SOBRE-008` | Perguntas frequentes e licenças funcionam sem conexão (conteúdo empacotado). Só os links externos (termos, política, fonte e licença de dados, e-mail de suporte) dependem de conexão; sem ela, seguem `RF-APP-DADOS-004`. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/sobre-o-app/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-PRIV-011](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md), [RNF-I18N-010](../../../../02-requisitos-nao-funcionais/01-sistema/internacionalizacao/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** —.

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Versão aceita visível | provável N/A | Mockado | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-sobre-003.test.ts` |
| C02 Abrir os Termos de Uso | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-sobre-003.test.ts` |
| C03 Abrir a Política de Privacidade no idioma primário | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-sobre-003.test.ts` |
| C04 Mesmo ambiente | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-sobre-003.test.ts` |
| C05 Sem conexão | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-sobre-003.test.ts` |
| C06 Nova versão ainda não aceita | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-idf-sobre-003.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-IDF-SOBRE-003] <título do cenário>`, para `grep -r RF-IDF-SOBRE-003 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-IDF-SOBRE-003.md](../../../../06-qualidade/validacoes/01-identidade-e-familia/sobre-o-app/RF-IDF-SOBRE-003.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-IDF-SOBRE-003 --componentes id-fam,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `id-fam`), acrescenta a execução e, no fim, `revalidar` e `indice 01-identidade-e-familia --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-IDF-SOBRE-003` | `5800fb6d98bf8f6a` |
| Cenário | `Abrir a Política de Privacidade no idioma primário` | `7b2be77f9063dd97` |
| Cenário | `Abrir os Termos de Uso` | `a1c0fe90e48c784b` |
| Cenário | `Mesmo ambiente` | `dbfa06f780ff356e` |
| Cenário | `Nova versão ainda não aceita` | `19926d049e6ecdd6` |
| Cenário | `Sem conexão` | `49080711de667594` |
| Cenário | `Versão aceita visível` | `d712f518d8c1ceb2` |
| RN | `RN-IDF-SOBRE-003` | `ec4a79936e395203` |
| RN | `RN-IDF-SOBRE-004` | `dbc2a394012bbef6` |
| RN | `RN-IDF-SOBRE-008` | `6b02687032a6f7a8` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-13 | criada | gerada a partir do RF aprovado |
