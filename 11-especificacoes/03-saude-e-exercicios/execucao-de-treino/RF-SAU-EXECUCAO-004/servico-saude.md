---
id: ESP-RF-SAU-EXECUCAO-004-servico-saude
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-SAU-EXECUCAO-004
componente: servico-saude
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario, 10-revisoes-de-requisitos/03-saude-e-exercicios]
afeta: [servico-saude]
base: 84400a1ecf29389a
atualizado: 2027-01-01
---

# RF-SAU-EXECUCAO-004 · servico-saude — Timer de descanso

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-SAU-EXECUCAO-004](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/historias-de-usuario/README.md#rf-sau-execucao-004--timer-de-descanso) · capacidade `execucao-de-treino` · visão do RF: [README](README.md) · fila: [_por-componente/servico-saude.md](../../_por-componente/servico-saude.md)

> Como membro, quero que o descanso comece sozinho depois de cada série e me avise quando acabar, para manter o ritmo do treino.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-31-r42 (2026-12-31) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Pré-requisito do componente | ⚠️ | Gerar o serviço com `node scripts/new-service.ts servico-saude health` em `codigo/servicos/servicos-cqrs` (ADR-0033); hoje só existe o README. |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: SAU-P-20, SAU-P-29, SAU-P-47 |

**Pronta**, depois de tratar os avisos ⚠️ acima.

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-saude/` (gerado); rota base `/api/health`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-saude](../../../../04-componentes/servicos-cqrs/servico-saude/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

Sem contrato próprio. Matriz: sem contrato (timer no aparelho, ADR-0039).

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-SAU-EXECUCAO-005` | **Descanso:** começa sozinho ao registrar uma série, com o descanso do exercício (`RN-SAU-TREINO-015`); num superset, só depois do último exercício do grupo, com a **soma** dos descansos dos exercícios do grupo (`RN-SAU-TREINO-013`; decidido em 2026-12-09, revisão r01 do módulo). Ajuste de ±15 s (entre 0 e 10 min), "Pular descanso" encerra, "Pausar" para a contagem (`RN-SAU-EXECUCAO-014`). Depois de um ajuste, o próprio contador oferece "Usar {tempo} sempre": ao aceitar, as próximas séries da sessão usam o novo descanso e ele conta como mudança para atualizar o treino (`RN-SAU-EXECUCAO-006`; DEC-528, FB-EXE-15); em superset a oferta não aparece, porque o tempo é a soma do grupo. O descanso não bloqueia: o usuário pode registrar a próxima série antes do fim. Nos últimos 3 s, o som de contagem (`RN-SAU-EXECUCAO-013`); ao terminar, **sempre vibra** nos apps mobile, com o app aberto ou fechado; com o app em segundo plano, aviso local, se houver permissão de notificação (pedida na primeira sessão guiada, nunca antes); sem permissão, só o aviso dentro do app. **Fora do app** (só nos apps mobile), a sessão e a contagem do descanso aparecem na Live Activity (iOS) e na notificação fixa (Android), com "Pular descanso" e "+15 s" (ADR-0039; decidido em 2026-12-10, revisão r02). No web-app, o aviso é só dentro do app, com a aba aberta. Respeita movimento reduzido e anuncia o fim ao leitor de tela. |
| `RN-SAU-EXECUCAO-013` | **Som do fim do descanso:** dura 4 s: três pulsos curtos de aviso, quando faltam 3, 2 e 1 s, e um sinal mais longo quando o descanso termina (descanso completo). Há dois sons próprios, com a mesma forma: **Clássico**, o padrão, com o tom do som da r01 ([`rest-countdown.wav`](../../../../../05-design/design-system/sons/README.md)), e **Grave**, em tons mais baixos ([`rest-countdown-grave.wav`](../../../../../05-design/design-system/sons/README.md)). A pessoa escolhe em Preferências (`RF-SAU-EXECUCAO-014`); a escolha vai para a conta e vale em todos os aparelhos, tocado num canal de áudio de aviso, **separado do canal de música**: a música da pessoa não para, no máximo abaixa durante o som. Com o app em segundo plano, o mesmo som vem na notificação local (se houver permissão). Usa o **volume de mídia** e toca também com o aparelho no modo silencioso, junto com a música (no iOS, com o app fechado ou em segundo plano, o som é o da notificação e o sistema o cala no modo silencioso: fica a vibração, `SAU-P-29`); a opção "Som do fim do descanso", no menu da execução, desliga o som e fica guardada no aparelho; a vibração continua (DEC-525, FB-PLT-03); "Pular descanso" e o ajuste do tempo reagendam ou cancelam o som. |
| `RN-SAU-EXECUCAO-014` | **Pausa:** a pessoa pausa e retoma o treino a qualquer momento, pelo relógio no topo. Pausar o treino para os dois relógios (treino e descanso); pausar só o descanso, no contador, não para o do treino. Em pausa não há som, vibração nem aviso de fim; a Live Activity e a notificação fixa mostram "Em pausa". Registrar uma série retoma o treino. O tempo em pausa não entra na duração. Uma pausa de 6 horas segue a regra da sessão esquecida (`RN-SAU-EXECUCAO-010`). |
| `RN-SAU-EXECUCAO-019` | **Celular deitado** (janela com 600 dp ou mais de largura e menos de 480 dp de altura, `DEC-2413`): com o teclado fechado e o descanso ou a contagem de tempo correndo, a **série atual aparece inteira** sem rolar, na letra padrão. Para caber, o topo fica numa linha só, com o nome do treino, o relógio e "Exercício N de M"; o exercício ocupa uma linha, sem a imagem; os atalhos (descanso, histórico, nota, pular) vão para depois das séries e rolam com elas; e o descanso ou a contagem fica na faixa baixa da `DEC-2413`, no Android e no iPhone. Com letra maior, em que a série e a faixa não cabem juntas, a faixa deixa de ficar presa embaixo: vem logo depois da série atual e rola com o conteúdo, com "Pular descanso" inteiro (`RNF-USAB-005`), e o rótulo "Descanso" some quando não cabe inteiro, sem reticências (decidido em 2027-01-01, SAU-P-57). A busca de "Trocar" e de "Adicionar exercício", com o teclado aberto, ocupa a tela inteira, só com fechar, campo e resultados (decidido em 2027-01-01, SAU-P-56). Com o teclado aberto, continuam as `RN-APP-TELA-002` e `-003` (decidido em 2026-12-31, SAU-P-47). |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/03-saude-e-exercicios/capacidades/execucao-de-treino/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-USAB-010](../../../../02-requisitos-nao-funcionais/01-sistema/usabilidade-e-acessibilidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0039](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0039-execucao-em-segundo-plano-nos-apps.md) (aprovado), [ADR-0040](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0040-privacidade-do-treino-em-segundo-plano.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Descanso automático | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-004.test.ts` |
| C02 Ajustar e pular | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-004.test.ts` |
| C03 Fim do descanso com o app em segundo plano | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-004.test.ts` |
| C04 Treino visível fora do app (apps mobile) | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-004.test.ts` |
| C05 Web sem segundo plano | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-004.test.ts` |
| C06 Superset | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-004.test.ts` |
| C07 Som nos últimos 3 segundos | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-004.test.ts` |
| C08 Movimento reduzido | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-004.test.ts` |
| C09 Pausar o descanso | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-004.test.ts` |
| C10 Guardar o novo descanso | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-004.test.ts` |
| C11 Som com o aparelho no silencioso | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-004.test.ts` |
| C12 Som desligado | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-004.test.ts` |
| C13 Celular deitado | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-saude/command-side/tests/rf-sau-execucao-004.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-SAU-EXECUCAO-004] <título do cenário>`, para `grep -r RF-SAU-EXECUCAO-004 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-SAU-EXECUCAO-004.md](../../../../06-qualidade/validacoes/03-saude-e-exercicios/execucao-de-treino/RF-SAU-EXECUCAO-004.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-SAU-EXECUCAO-004 --componentes sau,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `sau`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-SAU-EXECUCAO-004` | `c4007f1a7378bedb` |
| Cenário | `Ajustar e pular` | `8cfe6ac8f9f67c64` |
| Cenário | `Celular deitado` | `faafba682393ddf3` |
| Cenário | `Descanso automático` | `5c091002548e7adf` |
| Cenário | `Fim do descanso com o app em segundo plano` | `e8c1ae93e9f63df0` |
| Cenário | `Guardar o novo descanso` | `5a9173c7aaaf7388` |
| Cenário | `Movimento reduzido` | `e46f7749ccfcb04d` |
| Cenário | `Pausar o descanso` | `d9f3193d15e4c36c` |
| Cenário | `Som com o aparelho no silencioso` | `24fcd4ebe5cf52f1` |
| Cenário | `Som desligado` | `1c21b6e60f452903` |
| Cenário | `Som nos últimos 3 segundos` | `37b608fc1ca09a5e` |
| Cenário | `Superset` | `4281e618b46e6849` |
| Cenário | `Treino visível fora do app (apps mobile)` | `c8d7e05ea2b6f749` |
| Cenário | `Web sem segundo plano` | `b95d2a432de9d8ad` |
| RN | `RN-SAU-EXECUCAO-005` | `c201ba7b9285ec37` |
| RN | `RN-SAU-EXECUCAO-013` | `19e87315a39b2e01` |
| RN | `RN-SAU-EXECUCAO-014` | `85164c36ce624b8d` |
| RN | `RN-SAU-EXECUCAO-019` | `3168fc1693fe7836` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-11 | criada | gerada a partir do RF aprovado |
| 2026-12-12 | status a fazer → implementada |  |
| 2026-12-17 | base alterada; status implementada → a atualizar | Cenário `Guardar o novo descanso` (novo); Cenário `Pausar o descanso` (novo); Cenário `Som com o aparelho no silencioso` (novo); Cenário `Som desligado` (novo); RN `RN-SAU-EXECUCAO-005` (21943306→c201ba7b); RN `RN-SAU-EXECUCAO-013` (aa6ac98b→0ed508fb); RN `RN-SAU-EXECUCAO-014` (novo) |
| 2026-12-19 | base alterada | Cenário `Som nos últimos 3 segundos` (0f32fd5d→37b608fc); RN `RN-SAU-EXECUCAO-013` (0ed508fb→19e87315) |
| 2026-12-23 | base alterada | Cenário `Som nos últimos 3 segundos` (37b608fc→0f32fd5d) |
| 2026-12-23 | base alterada | Cenário `Som nos últimos 3 segundos` (0f32fd5d→37b608fc) |
| 2026-12-28 | status a atualizar → implementada |  |
| 2027-01-01 | base alterada; status implementada → a atualizar | Cenário `Celular deitado` (novo); RF `RF-SAU-EXECUCAO-004` (0d4b1993→c4007f1a); RN `RN-SAU-EXECUCAO-019` (novo) |
| 2027-01-01 | status a atualizar → implementada |  |
