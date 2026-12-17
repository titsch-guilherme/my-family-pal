---
id: ESP-RF-ALI-ALIMENTO-005-servico-alimentacao
status: em implementação   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: bloqueada   # gerado
responsavel: thread Implementar módulo de alimentação
rf: RF-ALI-ALIMENTO-005
componente: servico-alimentacao
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/historias-de-usuario, 10-revisoes-de-requisitos/02-alimentacao]
afeta: [servico-alimentacao]
base: 1798425545d40499
atualizado: 2026-12-13
---

# RF-ALI-ALIMENTO-005 · servico-alimentacao — Cadastrar alimento próprio

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-ALI-ALIMENTO-005](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/historias-de-usuario/README.md#rf-ali-alimento-005--cadastrar-alimento-próprio) · capacidade `catalogo-de-alimentos` · visão do RF: [README](README.md) · fila: [_por-componente/servico-alimentacao.md](../../_por-componente/servico-alimentacao.md)

> Como membro adulto, quero cadastrar um alimento que não existe no catálogo base, para usá-lo nas receitas da família.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-12-r02 (2026-12-12) |
| Auditoria de prontidão do RF | ⛔ | Componentes aprovados: NavigationRail (alterado depois da aprovação) |
| Schemas dos contratos em `codigo/contratos` | ✅ | 2 publicados |
| Pré-requisito do componente | ⚠️ | Gerar o serviço com `node scripts/new-service.ts servico-alimentacao nutrition` em `codigo/servicos/servicos-cqrs` (ADR-0033); hoje só existe o README. |

**Bloqueada:** resolva os itens ⛔ antes de começar.

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-alimentacao/` (gerado); rota base `/api/nutrition`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-alimentacao](../../../../04-componentes/servicos-cqrs/servico-alimentacao/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-CreateFood` | trata no `command-side` (handler + agregado + outbox) | [CreateFood.v1.json](../../../../codigo/contratos/nutrition/commands/CreateFood.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |
| `EVT-FoodCreated` | publica pelo outbox no `command-side`; projeções do `query-side` consomem | [FoodCreated.v1.json](../../../../codigo/contratos/nutrition/events/FoodCreated.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-ALI-ALIMENTO-002` | Um **alimento da família** pertence a uma família, é visível a todos os membros e só é criado, editado ou excluído por membros adultos. Dependente com conta vinculada não altera o catálogo. |
| `RN-ALI-ALIMENTO-004` | Todo alimento tem **valores por 100 g**: proteína, carboidrato e gordura em gramas (0 a 100, uma casa decimal) e calorias (kcal). Outros nutrientes são opcionais e vêm do artefato `_artefatos/catalogo-de-nutrientes` (`RN-ALI-ALIMENTO-014`) (decidido em 2026-12-12, ALI-P-27). Alimento líquido guarda os valores por 100 mL (`RF-ALI-ALIMENTO-011`). Esses valores são a representação interna, em unidades internacionais (g, kcal, mL); a exibição converte para a unidade escolhida nas configurações do app (`RN-ALI-ALIMENTO-011`). |
| `RN-ALI-ALIMENTO-005` | Em alimento próprio, nome é obrigatório (1 a 80 caracteres); marca é opcional (até 60); os três macros são obrigatórios e sua soma não passa de 100 g por 100 g; calorias são opcionais: se omitidas, são calculadas por 4 kcal/g de proteína e carboidrato e 9 kcal/g de gordura; se informadas, valem como informadas (rótulo da embalagem). Porção padrão em gramas (valor interno), maior que 0 (padrão 100 g); exibida na unidade configurada. |
| `RN-ALI-ALIMENTO-011` | **Unidades de medida:** a unidade de medida é uma configuração do app (ex.: g/mL ou oz/fl oz). Internamente tudo é armazenado em unidades internacionais (SI) e convertido só na camada de apresentação; entradas do usuário em outra unidade são convertidas ao salvar. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-CQRS-SEG-001](../../../../02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs/README.md), [RNF-CQRS-DISP-001](../../../../02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0018](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0018-contratos-cqrs-sobre-http-e-envelope-de-eventos.md) (aprovado), [ADR-0046](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0046-catalogo-base-de-alimentos-fontes-e-licencas.md) (aprovado), [ADR-0047](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0047-valores-nutricionais-medidas-e-valores-congelados.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Cadastro válido | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-005.test.ts` |
| C02 Dados obrigatórios ausentes | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-005.test.ts` |
| C03 Valores impossíveis | provável N/A | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-alimento-005.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-ALI-ALIMENTO-005] <título do cenário>`, para `grep -r RF-ALI-ALIMENTO-005 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-ALI-ALIMENTO-005.md](../../../../06-qualidade/validacoes/02-alimentacao/catalogo-de-alimentos/RF-ALI-ALIMENTO-005.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-ALI-ALIMENTO-005 --componentes ali,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `ali`), acrescenta a execução e, no fim, `revalidar` e `indice 02-alimentacao --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-ALI-ALIMENTO-005` | `442f023d72d10f45` |
| Cenário | `Cadastro válido` | `f98f8eee575f198c` |
| Cenário | `Dados obrigatórios ausentes` | `03eb56bcd2ef01ca` |
| Cenário | `Valores impossíveis` | `d627233a4811e591` |
| RN | `RN-ALI-ALIMENTO-002` | `d8c761fb992bcb1b` |
| RN | `RN-ALI-ALIMENTO-004` | `58034c7999f5e246` |
| RN | `RN-ALI-ALIMENTO-005` | `1e33340dd9e6f702` |
| RN | `RN-ALI-ALIMENTO-011` | `a3c7eb168b5735e0` |
| Contrato | `codigo/contratos/nutrition/commands/CreateFood.v1.json` | `12c4c7e39baab125` |
| Contrato | `codigo/contratos/nutrition/events/FoodCreated.v1.json` | `7b697268b624609c` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-12 | criada | gerada a partir do RF aprovado |
| 2026-12-13 | status a fazer → em implementação | thread Implementar módulo de alimentação |
| 2026-12-13 | base alterada; status em implementação → a atualizar | Contrato `codigo/contratos/nutrition/commands/CreateFood.v1.json` (afa92dcb→12c4c7e3) |
| 2026-12-13 | status a atualizar → em implementação | thread Implementar módulo de alimentação |
