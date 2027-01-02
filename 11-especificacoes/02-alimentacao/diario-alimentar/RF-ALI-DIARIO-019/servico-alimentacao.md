---
id: ESP-RF-ALI-DIARIO-019-servico-alimentacao
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-ALI-DIARIO-019
componente: servico-alimentacao
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar/historias-de-usuario, 10-revisoes-de-requisitos/02-alimentacao]
afeta: [servico-alimentacao]
base: 18d0b76acc607d63
atualizado: 2027-01-02
---

# RF-ALI-DIARIO-019 · servico-alimentacao — Ajustar os ingredientes ao registrar

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-ALI-DIARIO-019](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar/historias-de-usuario/README.md#rf-ali-diario-019--ajustar-os-ingredientes-ao-registrar) · capacidade `diario-alimentar` · visão do RF: [README](README.md) · fila: [_por-componente/servico-alimentacao.md](../../_por-componente/servico-alimentacao.md)

> Como membro, quero ajustar cada ingrediente flexível numa barra e tirar ou mudar qualquer outro ingrediente na hora de registrar, para o diário ter o que comi de verdade, mesmo quando faltou algo em casa.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-27-r34 (2026-12-27) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 3 publicados |
| Pré-requisito do componente | ⚠️ | Gerar o serviço com `node scripts/new-service.ts servico-alimentacao nutrition` em `codigo/servicos/servicos-cqrs` (ADR-0033); hoje só existe o README. |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: ALI-P-61 |

**Pronta**, depois de tratar os avisos ⚠️ acima.

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-alimentacao/` (gerado); rota base `/api/nutrition`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-alimentacao](../../../../04-componentes/servicos-cqrs/servico-alimentacao/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-LogFood` | trata no `command-side` (handler + agregado + outbox) | [LogFood.v1.json](../../../../codigo/contratos/nutrition/commands/LogFood.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |
| `CMD-LogPlannedMeal` | trata no `command-side` (handler + agregado + outbox) | [LogPlannedMeal.v1.json](../../../../codigo/contratos/nutrition/commands/LogPlannedMeal.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |
| `CMD-UpdateDiaryEntry` | trata no `command-side` (handler + agregado + outbox) | [UpdateDiaryEntry.v1.json](../../../../codigo/contratos/nutrition/commands/UpdateDiaryEntry.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-ALI-DIARIO-022` | **Ajustar os ingredientes ao registrar:** ao registrar uma receita ou refeição do cardápio com ingredientes flexíveis (`RN-ALI-RECEITA-014`), cada flexível tem uma barra compacta, no próprio registro, sem abrir outra tela. A barra vai de **0 a 3 vezes** a quantidade da receita para a porção escolhida, em passos de 5 g ou 5 mL, ou 0,25 unidade, com uma marca na quantidade da receita. Tocar no valor permite digitar. **Ponto de partida:** no "Comi o planejado", a quantidade do membro no cardápio (`RN-ALI-CARDAPIO-018`); numa receita, a da receita. Os **outros ingredientes** também podem mudar (`ALI-P-61`): "Outros ingredientes" (ou "Ingredientes", quando nenhum é flexível), fechado por padrão para o registro continuar rápido, abre a lista de todos os que não são flexíveis, cada um marcado e com a quantidade num campo. **Desmarcar** tira o ingrediente do registro ("não usei hoje"); mudar o número registra a quantidade que a pessoa usou. Vale para receita, refeição do cardápio e alimento composto. Com algo mudado, a linha fechada diz o que mudou ("Sem creme de leite") e "Voltar à receita" desfaz. Mudar a **porção** multiplica todos os ingredientes, inclusive os já ajustados; o que foi tirado continua fora. Pelo menos um ingrediente fica: sem nenhum, a pessoa desmarca o prato. As calorias do prato e o "Restam" do dia mudam enquanto a pessoa arrasta. Zero tira o ingrediente do registro. O ajuste vale **só para aquele registro**: não muda o cardápio, a receita, a lista de compras nem o que os outros comeram. Alterar um registro que já tem ingredientes mostra as mesmas barras e a mesma lista, com o que foi tirado desmarcado, para poder voltar. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-PRIV-002](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md), [RNF-PRIV-004](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0018](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0018-contratos-cqrs-sobre-http-e-envelope-de-eventos.md) (aprovado), [ADR-0047](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0047-valores-nutricionais-medidas-e-valores-congelados.md) (aprovado), [ADR-0092](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0092-montagem-do-cardapio-previa-do-dia-e-ingredientes-no-diario.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Comi o planejado, com ajuste | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-019.test.ts` |
| C02 Registrar uma receita com flexíveis | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-019.test.ts` |
| C03 Mudar a porção depois do ajuste | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-019.test.ts` |
| C04 Não comeu o ingrediente | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-019.test.ts` |
| C05 Receita sem flexíveis | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-019.test.ts` |
| C06 Alterar depois de registrar | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-019.test.ts` |
| C07 O ajuste é só meu | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-019.test.ts` |
| C08 Registro rápido | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-019.test.ts` |
| C09 Tirar um ingrediente que não usei | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-019.test.ts` |
| C10 Mudar a quantidade de um ingrediente não flexível | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-019.test.ts` |
| C11 Tirar um ingrediente do alimento composto | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-019.test.ts` |
| C12 Pôr de volta ao alterar | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-019.test.ts` |
| C13 Tirar todos os ingredientes | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-019.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-ALI-DIARIO-019] <título do cenário>`, para `grep -r RF-ALI-DIARIO-019 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-ALI-DIARIO-019.md](../../../../06-qualidade/validacoes/02-alimentacao/diario-alimentar/RF-ALI-DIARIO-019.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-ALI-DIARIO-019 --componentes ali,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `ali`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-ALI-DIARIO-019` | `b7e67c5cf5120d1f` |
| Cenário | `Alterar depois de registrar` | `80841703cb13604f` |
| Cenário | `Comi o planejado, com ajuste` | `46a55988243256b5` |
| Cenário | `Mudar a porção depois do ajuste` | `9ac52c20bdb95df1` |
| Cenário | `Mudar a quantidade de um ingrediente não flexível` | `558a1e9d4b85e2c3` |
| Cenário | `Não comeu o ingrediente` | `fc262783c33223e5` |
| Cenário | `O ajuste é só meu` | `be70a6f51c2cbf71` |
| Cenário | `Pôr de volta ao alterar` | `5ba54a9d8790068a` |
| Cenário | `Receita sem flexíveis` | `600ae6f74870ca3f` |
| Cenário | `Registrar uma receita com flexíveis` | `b02e5fafca75b7be` |
| Cenário | `Registro rápido` | `16516566d0f64be5` |
| Cenário | `Tirar todos os ingredientes` | `358501b869f72957` |
| Cenário | `Tirar um ingrediente do alimento composto` | `885b77f1984bb9dc` |
| Cenário | `Tirar um ingrediente que não usei` | `764c51a83ef2ce10` |
| RN | `RN-ALI-DIARIO-022` | `84bcf6d523db66aa` |
| Contrato | `codigo/contratos/nutrition/commands/LogFood.v1.json` | `ddd1516de917d442` |
| Contrato | `codigo/contratos/nutrition/commands/LogPlannedMeal.v1.json` | `415ce96b3b801c8b` |
| Contrato | `codigo/contratos/nutrition/commands/UpdateDiaryEntry.v1.json` | `6464318303d48be8` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-27 | criada | gerada a partir do RF aprovado |
| 2026-12-28 | base alterada | Contrato `codigo/contratos/nutrition/commands/LogFood.v1.json` (3cbc3a0d→ddd1516d); Contrato `codigo/contratos/nutrition/commands/LogPlannedMeal.v1.json` (48ccb430→415ce96b); Contrato `codigo/contratos/nutrition/commands/UpdateDiaryEntry.v1.json` (c17dafe5→64643183) |
| 2027-01-02 | status a fazer → implementada |  |
