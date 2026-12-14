---
id: ESP-RF-APP-DADOS-006-web-app
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: bloqueada   # gerado
responsavel: thread lote 1 web (PR 228)
rf: RF-APP-DADOS-006
componente: web-app
deriva_de: [01-requisitos-funcionais/00-compartilhado/capacidades/dados-e-conexao/historias-de-usuario, 10-revisoes-de-requisitos/00-compartilhado]
afeta: [web-app]
base: 0550b87ab3910649
atualizado: 2026-12-14
---

# RF-APP-DADOS-006 · web-app — Voltar de uma criação atualiza a tela de origem

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-APP-DADOS-006](../../../../01-requisitos-funcionais/00-compartilhado/capacidades/dados-e-conexao/historias-de-usuario/README.md#rf-app-dados-006--voltar-de-uma-criação-atualiza-a-tela-de-origem) · capacidade `dados-e-conexao` · visão do RF: [README](README.md) · fila: [_por-componente/web-app.md](../../_por-componente/web-app.md)

> Como membro, quero que a tela de onde saí para criar algo já mostre o que criei quando eu voltar, para não achar que a criação falhou.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-14-r11 (2026-12-14) |
| Auditoria de prontidão do RF | ⛔ | Tela desenhada: Nenhuma tela em 05-design/telas/<etapa>/compartilhado/ cita o RF. Matriz: Telas com dados dos módulos 01, 03 e 07 |
| Telas em `3-aprovado` | ⚠️ | RF sem tela desenhada (confirme se a interface é do sistema) |
| Componentes do design system em `3-aprovado` | ✅ | 0 componentes |

**Bloqueada:** resolva os itens ⛔ antes de começar.

## 2. Onde implementar

- **Módulo:** `@mfp/web-app-dados-e-conexao` (remote) em `codigo/apps/web-app/modules/dados-e-conexao/` (a criar pela receita de 09-modulos-e-camadas §6).
- **Camadas:** `src/{domain,application,adapters/outbound,adapters/inbound,di}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
- **Regras de arquitetura:** [09-modulos-e-camadas §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#33-regras-obrigatórias-e-verificáveis) (R1 a R7). Navegação para outro domínio só por `core:navigation`.
- **Arquitetura do componente:** [03-arquitetura/02-por-componente/web-app](../../../../03-arquitetura/02-por-componente/web-app/README.md) · ficha [04-componentes/web-app](../../../../04-componentes/web-app/README.md).

## 3. Contratos

Sem contrato próprio. Matriz: —.

## 4. Interface: telas, design system e fluxos

Nenhuma tela desenhada liga este RF (interface do sistema ou comportamento sem tela).

**Sempre:** textos em recurso traduzível en-US e pt-BR ([internacionalização](../../../../05-design/design-system/internacionalizacao.md)), quatro tamanhos de tela com ActionDock na ação primária ([adaptatividade](../../../../05-design/design-system/adaptatividade.md)), temas claro e escuro, tokens de [plataformas.md](../../../../05-design/design-system/plataformas.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-APP-DADOS-008` | **Criação reflete na origem:** quando uma ação de criar, editar ou excluir é confirmada pelo serviço, o app atualiza na hora os dados guardados das telas que mostram aquele item (lista, detalhe, contagens do Início), com o que acabou de salvar, e marca essas telas para buscar de novo em segundo plano quando voltarem a aparecer. Voltar sem confirmar nada não busca de novo. Se a leitura do serviço ainda não tem o item (projeção atrasada, `minVersion` do CQRS), o item salvo continua visível até a leitura alcançar. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/00-compartilhado/capacidades/dados-e-conexao/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-DISP-007](../../../../02-requisitos-nao-funcionais/01-sistema/disponibilidade-e-resiliencia/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0042](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0042-offline-first-para-leitura-online-first-para-acoes.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Criar e voltar | cobre | Unitário, Mockado, E2E | `codigo/apps/web-app/modules/dados-e-conexao/tests/rf-app-dados-006.test.tsx` |
| C02 A lista já tinha itens | cobre | Unitário, Mockado, Screenshot | `codigo/apps/web-app/modules/dados-e-conexao/tests/rf-app-dados-006.test.tsx` |
| C03 Voltar sem criar | cobre | Unitário | `codigo/apps/web-app/modules/dados-e-conexao/tests/rf-app-dados-006.test.tsx` |
| C04 O serviço ainda não mostra o item novo | cobre | Unitário, Mockado | `codigo/apps/web-app/modules/dados-e-conexao/tests/rf-app-dados-006.test.tsx` |
| C05 Criação feita por outro caminho | cobre | E2E | `codigo/apps/web-app/modules/dados-e-conexao/tests/rf-app-dados-006.test.tsx` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-APP-DADOS-006] <título do cenário>`, para `grep -r RF-APP-DADOS-006 codigo/` achar todos.

- **Níveis:** unidade e componente (Vitest + Testing Library) em `tests/`. Onde roda: CI ci-web-app ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm --filter "./apps/web-app/**" typecheck test lint` (em `codigo/`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-APP-DADOS-006.md](../../../../06-qualidade/validacoes/00-compartilhado/dados-e-conexao/RF-APP-DADOS-006.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-APP-DADOS-006 --componentes and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `web`), acrescenta a execução e, no fim, `revalidar` e `indice 00-compartilhado --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/web-app.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-APP-DADOS-006` | `18f068849a68dfe2` |
| Cenário | `A lista já tinha itens` | `c28a525382e32425` |
| Cenário | `Criar e voltar` | `2b096f65bc8b101b` |
| Cenário | `Criação feita por outro caminho` | `ba058a640fe947a8` |
| Cenário | `O serviço ainda não mostra o item novo` | `93a3ad25d8ec8562` |
| Cenário | `Voltar sem criar` | `b9a30ebba00dbbe1` |
| RN | `RN-APP-DADOS-008` | `24e3d9767c9f72ff` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.

- 2026-12-14, PR titsch-guilherme/my-family-pal#228: código web de C01 a C04 (Objetivos: `rememberCreatedGoal`, `withSavedGoals`, `goalReadBack` em `modules/goals/.../state.ts`; Família: opção `saved` do `useAction` e `writeNewMember`). A spec fica `a fazer` porque a auditoria do requisito ainda dá "tela não desenhada": a linha Requisitos do README de `DadosEConexao` não cita o RF-APP-DADOS-006, e corrigir o README invalida a aprovação da tela (o hash inclui o README). A correção é da thread de design, numa rodada; depois disso, `status ... em implementação` e, com o código na base, `implementada`.
- Reproduzido em dev antes do código (conta de teste, Playwright): de volta à lista, "Nenhum objetivo ainda" por ~1 s; o objetivo aparecia ~4,4 s depois do clique em "Criar objetivo".
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-14 | criada | gerada a partir do RF aprovado |
| 2026-12-14 | status a fazer → em implementação | thread lote 1 web (PR 228) |
| 2026-12-14 | status em implementação → a fazer |  |
