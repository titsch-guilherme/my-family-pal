---
id: ESP-RF-ALI-CARDAPIO-009-servico-alimentacao
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: Thread Implementar módulo de alimentação
rf: RF-ALI-CARDAPIO-009
componente: servico-alimentacao
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal/historias-de-usuario, 10-revisoes-de-requisitos/02-alimentacao]
afeta: [servico-alimentacao]
base: 5d4e70b25f82b75c
atualizado: 2026-12-26
---

# RF-ALI-CARDAPIO-009 · servico-alimentacao — Avisos quando não é possível atender as metas

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-ALI-CARDAPIO-009](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal/historias-de-usuario/README.md#rf-ali-cardapio-009--avisos-quando-não-é-possível-atender-as-metas) · capacidade `cardapio-semanal` · visão do RF: [README](README.md) · fila: [_por-componente/servico-alimentacao.md](../../_por-componente/servico-alimentacao.md)

> Como membro adulto, quero ser avisado quando o catálogo ou as metas não permitem um bom plano, para saber o que fazer.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-19-r19 (2026-12-19) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 1 publicados |
| Pré-requisito do componente | ⚠️ | Gerar o serviço com `node scripts/new-service.ts servico-alimentacao nutrition` em `codigo/servicos/servicos-cqrs` (ADR-0033); hoje só existe o README. |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: ALI-P-07 |

**Pronta**, depois de tratar os avisos ⚠️ acima.

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-alimentacao/` (gerado); rota base `/api/nutrition`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-alimentacao](../../../../04-componentes/servicos-cqrs/servico-alimentacao/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-GenerateWeeklyMenu` | trata no `command-side` (handler + agregado + outbox) | [GenerateWeeklyMenu.v1.json](../../../../codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-ALI-CARDAPIO-006` | O cardápio usa **apenas receitas elegíveis do catálogo da família** (`RN-ALI-RECEITA-007`) e os **alimentos com refeições marcadas pela família** (`RN-ALI-ALIMENTO-021`), cada um só nas refeições marcadas. Uma receita ou um alimento aparece no máximo 2 vezes por semana, salvo falta de opções. |
| `RN-ALI-CARDAPIO-007` | **Melhor esforço:** o app busca a melhor cobertura possível. Se não alcança a faixa, o cardápio é gerado mesmo assim, com aviso por dia e membro. Nunca cria receitas nem inclui alimento fora do catálogo da família. Sem receitas elegíveis para um tipo de refeição, essa refeição fica vazia com aviso. Sem metas, usa porção padrão. |
| `RN-ALI-CARDAPIO-015` | **Avisos dispensáveis e empilhados:** os avisos de atenção do cardápio (metas não atendidas, ninguém com meta, meta de um membro mudada depois de gerar, refeição vazia, poucas receitas para variar e poucas receitas compatíveis com as restrições, `RN-ALI-CARDAPIO-007` e `RN-ALI-RESTRICAO-004`) podem ser **dispensados** por qualquer membro que os vê. A dispensa vale **só para quem dispensou**, em todos os aparelhos dele, e para aquele aviso daquele cardápio. O aviso dispensado **volta** quando o cardápio da semana muda (gerar de novo, ajustar uma refeição, replicar uma refeição ou aprovar) e o aviso continua valendo. Com **dois ou mais avisos**, a tela mostra um só, recolhido, com "Mais N avisos"; tocar abre a lista, e "Mostrar menos" recolhe; a tela abre sempre recolhida. Ordem: ninguém com meta, meta de um membro mudada, refeição vazia, meta não atendida (por dia e membro), poucas receitas compatíveis com as restrições, poucas receitas para variar. O aviso de informação "Rascunho" fica fora da pilha e não se dispensa. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-USAB-011](../../../../02-requisitos-nao-funcionais/01-sistema/usabilidade-e-acessibilidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0017](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0017-assistente-com-capacidades-do-usuario.md) (aprovado), [ADR-0018](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0018-contratos-cqrs-sobre-http-e-envelope-de-eventos.md) (aprovado), [ADR-0050](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0050-geracao-do-cardapio-por-otimizacao-no-servico.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Cobertura baixa | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-009.test.ts` |
| C02 Ninguém tem meta | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-009.test.ts` |
| C03 Poucas receitas | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-009.test.ts` |
| C04 Vários avisos viram um | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-009.test.ts` |
| C05 Dispensar um aviso | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-009.test.ts` |
| C06 O aviso dispensado volta quando o cardápio muda | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-cardapio-009.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-ALI-CARDAPIO-009] <título do cenário>`, para `grep -r RF-ALI-CARDAPIO-009 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-ALI-CARDAPIO-009.md](../../../../06-qualidade/validacoes/02-alimentacao/cardapio-semanal/RF-ALI-CARDAPIO-009.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-ALI-CARDAPIO-009 --componentes ali,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `ali`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-ALI-CARDAPIO-009` | `93019fbe38756008` |
| Cenário | `Cobertura baixa` | `78aa8060b80814f3` |
| Cenário | `Dispensar um aviso` | `7031a5e6dd90fe4d` |
| Cenário | `Ninguém tem meta` | `6bf3d85df0961b72` |
| Cenário | `O aviso dispensado volta quando o cardápio muda` | `4a80cb3713616ffa` |
| Cenário | `Poucas receitas` | `7df24c88f31e5aff` |
| Cenário | `Vários avisos viram um` | `79a140c403ec9115` |
| RN | `RN-ALI-CARDAPIO-006` | `fc5c4e68ab7c5f37` |
| RN | `RN-ALI-CARDAPIO-007` | `1151cfc2273bfcf4` |
| RN | `RN-ALI-CARDAPIO-015` | `d8d1ff15961c40cc` |
| Contrato | `codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json` | `3a8813e230071cd8` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-12 | criada | gerada a partir do RF aprovado |
| 2026-12-13 | status a fazer → em implementação | Thread Implementar módulo de alimentação |
| 2026-12-14 | base alterada; status em implementação → a atualizar | Contrato `codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json` (ba89d172→3b1200bd) |
| 2026-12-22 | base alterada | Cenário `Dispensar um aviso` (novo); Cenário `O aviso dispensado volta quando o cardápio muda` (novo); Cenário `Vários avisos viram um` (novo); RF `RF-ALI-CARDAPIO-009` (1cccc628→93019fbe); RN `RN-ALI-CARDAPIO-006` (d6389a60→fc5c4e68); RN `RN-ALI-CARDAPIO-015` (novo) |
| 2026-12-24 | base alterada | Contrato `codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json` (3b1200bd→ef9f23e8) |
| 2026-12-25 | base alterada | Contrato `codigo/contratos/nutrition/commands/GenerateWeeklyMenu.v1.json` (ef9f23e8→3a8813e2) |
| 2026-12-25 | status a atualizar → implementada |  |
| 2026-12-26 | base alterada; status implementada → a atualizar | RN `RN-ALI-CARDAPIO-015` (89907886→d8d1ff15) |
| 2026-12-26 | status a atualizar → implementada |  |
