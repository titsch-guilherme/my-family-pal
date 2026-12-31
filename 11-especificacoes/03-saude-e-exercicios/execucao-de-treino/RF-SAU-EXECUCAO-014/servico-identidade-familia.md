---
id: ESP-RF-SAU-EXECUCAO-014-servico-identidade-familia
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-SAU-EXECUCAO-014
componente: servico-identidade-familia
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario, 10-revisoes-de-requisitos/03-saude-e-exercicios]
afeta: [servico-identidade-familia]
base: 7181c4d9916c394d
atualizado: 2026-12-30
---

# RF-SAU-EXECUCAO-014 · servico-identidade-familia — Escolher o som do fim do descanso

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-SAU-EXECUCAO-014](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario/README.md#rf-sau-execucao-014--escolher-o-som-do-fim-do-descanso) · capacidade `execucao-de-treino` · visão do RF: [README](README.md) · fila: [_por-componente/servico-identidade-familia.md](../../_por-componente/servico-identidade-familia.md)

> Como membro que treina, quero escolher entre dois sons para o fim do descanso, para usar o que ouço melhor e acho mais agradável.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-19-r29 (2026-12-19) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 3 publicados |

**Pronta.**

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
| `EVT-UserPreferencesUpdated` | publica pelo outbox no `command-side`; projeções do `query-side` consomem | [UserPreferencesUpdated.v1.json](../../../../codigo/contratos/family/events/UserPreferencesUpdated.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-SAU-EXECUCAO-013` | **Som do fim do descanso:** dura 4 s: três pulsos curtos de aviso, quando faltam 3, 2 e 1 s, e um sinal mais longo quando o descanso termina (descanso completo). Há dois sons próprios, com a mesma forma: **Clássico**, o padrão, com o tom do som da r01 ([`rest-countdown.wav`](../../../../../05-design/design-system/sons/README.md)), e **Grave**, em tons mais baixos ([`rest-countdown-grave.wav`](../../../../../05-design/design-system/sons/README.md)). A pessoa escolhe em Preferências (`RF-SAU-EXECUCAO-014`); a escolha vai para a conta e vale em todos os aparelhos, tocado num canal de áudio de aviso, **separado do canal de música**: a música da pessoa não para, no máximo abaixa durante o som. Com o app em segundo plano, o mesmo som vem na notificação local (se houver permissão). Usa o **volume de mídia** e toca também com o aparelho no modo silencioso, junto com a música (no iOS, com o app fechado ou em segundo plano, o som é o da notificação e o sistema o cala no modo silencioso: fica a vibração, `SAU-P-29`); a opção "Som do fim do descanso", no menu da execução, desliga o som e fica guardada no aparelho; a vibração continua (DEC-525, FB-PLT-03); "Pular descanso" e o ajuste do tempo reagendam ou cancelam o som. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-USAB-010](../../../../02-requisitos-nao-funcionais/01-sistema/usabilidade-e-acessibilidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0070](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0070-preferencias-do-membro-no-servidor.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Som padrão | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-sau-execucao-014.test.ts` |
| C02 Escolher o som grave | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-sau-execucao-014.test.ts` |
| C03 A escolha vale em todos os aparelhos | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-sau-execucao-014.test.ts` |
| C04 Som desligado na execução | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-identidade-familia/command-side/tests/rf-sau-execucao-014.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-SAU-EXECUCAO-014] <título do cenário>`, para `grep -r RF-SAU-EXECUCAO-014 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-SAU-EXECUCAO-014.md](../../../../06-qualidade/validacoes/03-saude-e-exercicios/execucao-de-treino/RF-SAU-EXECUCAO-014.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-SAU-EXECUCAO-014 --componentes id-fam,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `id-fam`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-SAU-EXECUCAO-014` | `29e380eb0d37ad22` |
| Cenário | `A escolha vale em todos os aparelhos` | `a33cedf7c519f169` |
| Cenário | `Escolher o som grave` | `be3247679dde03a5` |
| Cenário | `Som desligado na execução` | `697cea35d9e037ed` |
| Cenário | `Som padrão` | `8cfd49cbbf351b63` |
| RN | `RN-SAU-EXECUCAO-013` | `19e87315a39b2e01` |
| Contrato | `codigo/contratos/family/commands/UpdateMyPreferences.v1.json` | `4bb32ee89ef1352a` |
| Contrato | `codigo/contratos/family/events/UserPreferencesUpdated.v1.json` | `3206e6978be7787a` |
| Contrato | `codigo/contratos/family/queries/GetMyPreferences.v1.json` | `a20652b793ec246e` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-19 | criada | gerada a partir do RF aprovado |
| 2026-12-26 | base alterada | Contrato `codigo/contratos/family/commands/UpdateMyPreferences.v1.json` (8430c174→8979ca1e); Contrato `codigo/contratos/family/events/UserPreferencesUpdated.v1.json` (novo); Contrato `codigo/contratos/family/queries/GetMyPreferences.v1.json` (e95ad027→e530b3b1) |
| 2026-12-26 | status a fazer → implementada |  |
| 2026-12-26 | base alterada; status implementada → a atualizar | Contrato `codigo/contratos/family/commands/UpdateMyPreferences.v1.json` (8979ca1e→329a359e); Contrato `codigo/contratos/family/queries/GetMyPreferences.v1.json` (e530b3b1→722503cf) |
| 2026-12-26 | status a atualizar → implementada |  |
| 2026-12-30 | base alterada; status implementada → a atualizar | Contrato `codigo/contratos/family/commands/UpdateMyPreferences.v1.json` (329a359e→4bb32ee8); Contrato `codigo/contratos/family/queries/GetMyPreferences.v1.json` (722503cf→a20652b7) |
| 2026-12-30 | status a atualizar → implementada |  |
