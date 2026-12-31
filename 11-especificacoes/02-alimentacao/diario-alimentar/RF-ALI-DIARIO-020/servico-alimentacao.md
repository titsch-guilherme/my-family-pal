---
id: ESP-RF-ALI-DIARIO-020-servico-alimentacao
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: Claude (thread Editar cada valor do registro rápido)
rf: RF-ALI-DIARIO-020
componente: servico-alimentacao
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar/historias-de-usuario, 10-revisoes-de-requisitos/02-alimentacao]
afeta: [servico-alimentacao]
base: 2d3d93b31604180c
atualizado: 2026-12-31
---

# RF-ALI-DIARIO-020 · servico-alimentacao — Alterar os valores de um registro de calorias rápidas

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-ALI-DIARIO-020](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar/historias-de-usuario/README.md#rf-ali-diario-020--alterar-os-valores-de-um-registro-de-calorias-rápidas) · capacidade `diario-alimentar` · visão do RF: [README](README.md) · fila: [_por-componente/servico-alimentacao.md](../../_por-componente/servico-alimentacao.md)

> Como membro, quero mudar as calorias, cada macro ou a descrição de um registro de calorias rápidas que já fiz, um de cada vez, para corrigir só o que estava errado, sem apagar e registrar de novo.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-31-r39 (2026-12-31) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 1 publicados |
| Pré-requisito do componente | ⚠️ | Gerar o serviço com `node scripts/new-service.ts servico-alimentacao nutrition` em `codigo/servicos/servicos-cqrs` (ADR-0033); hoje só existe o README. |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: ALI-P-85 |

**Pronta**, depois de tratar os avisos ⚠️ acima.

## 2. Onde implementar

- **Serviço:** `codigo/servicos/servicos-cqrs/servico-alimentacao/` (gerado); rota base `/api/nutrition`.
- **Camadas (cada lado):** `src/domain` (agregados, regras RN, eventos), `src/application` (handlers de command ou query), `src/ports`, `src/adapters` (http Fastify, dynamodb, outbox), `src/main` (composição).
- **Regras de arquitetura:** [09-modulos-e-camadas §3.2 e §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#32-serviços-command-side-e-query-side-e-api-agente); autorização por papel em todo command e query (`RN-IDF-MEMBRO-012`).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/servicos-cqrs](../../../../03-arquitetura/02-por-componente/servicos-cqrs/README.md) · [04-componentes/servicos-cqrs/servico-alimentacao](../../../../04-componentes/servicos-cqrs/servico-alimentacao/README.md) · [modelo de dados](../../../../03-arquitetura/01-sistema/04-dados/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-UpdateDiaryEntry` | trata no `command-side` (handler + agregado + outbox) | [UpdateDiaryEntry.v1.json](../../../../codigo/contratos/nutrition/commands/UpdateDiaryEntry.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md) |

## 4. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-ALI-DIARIO-023` | **Alterar calorias rápidas:** num registro de calorias rápidas, "Alterar registro" abre com calorias, descrição, carboidrato, proteína e gordura preenchidos como foram gravados, além da refeição. **Cada valor muda sozinho:** mexer em um não recalcula, não apaga e não trava os outros. Macro gravado em 0 vem em branco, e apagar um macro volta a deixá-lo sem valor; apagar a descrição volta a "Calorias rápidas". Os limites são os de `RN-ALI-DIARIO-011`; com um valor fora do limite, nada é salvo e o campo diz o limite. O registro continua o mesmo: autor, dia e hora não mudam. Vale para quem pode editar o diário (`RN-ALI-DIARIO-008`) e pede conexão (`RN-ALI-DIARIO-019`). **Quando as calorias não batem com os macros, valem as calorias digitadas:** o total do dia soma o que a pessoa informou, em cada valor. Se só os macros já dariam mais que as calorias (4 kcal por g de carboidrato e de proteína, 9 por g de gordura), com diferença maior que 10% das calorias e que 10 kcal, uma linha abaixo dos macros diz quanto dariam. Ela não impede salvar e aparece também ao registrar (`RF-ALI-DIARIO-007`). Se os macros dão menos que as calorias, nada aparece: é o caso de quem só sabe um deles, e o do álcool. Registro de alimento, receita ou prato do cardápio continua mudando pela quantidade e pelos ingredientes (`RN-ALI-DIARIO-006`, `-022`), nunca pelos macros. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/02-alimentacao/capacidades/diario-alimentar/regras-de-negocio/README.md).

## 5. Qualidade exigida

- **RNF:** [RNF-PRIV-002](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md), [RNF-PRIV-004](../../../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0018](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0018-contratos-cqrs-sobre-http-e-envelope-de-eventos.md) (aprovado), [ADR-0047](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0047-valores-nutricionais-medidas-e-valores-congelados.md) (aprovado).

## 6. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Mudar só as calorias | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-020.test.ts` |
| C02 Mudar só um macro | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-020.test.ts` |
| C03 Preencher ou apagar um macro | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-020.test.ts` |
| C04 Mudar a descrição | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-020.test.ts` |
| C05 Macros acima das calorias | cobre | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-020.test.ts` |
| C06 Valor fora do limite ao alterar | cobre | Unitário | `codigo/servicos/servicos-cqrs/servico-alimentacao/command-side/tests/rf-ali-diario-020.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-ALI-DIARIO-020] <título do cenário>`, para `grep -r RF-ALI-DIARIO-020 codigo/` achar todos.

- **Níveis:** unidade (domínio e handlers) e integração (Fastify `inject`, adaptadores) em `tests/` de cada lado; contrato (payload validado pelo JSON Schema). Onde roda: CI ci-servicos-cqrs ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm typecheck && pnpm test && pnpm build` em `command-side` e `query-side` ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** `06-qualidade/validacoes/02-alimentacao/diario-alimentar/RF-ALI-DIARIO-020.md` (ainda não criado). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-ALI-DIARIO-020 --componentes ali,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `ali`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/servicos-cqrs.md); marque esta spec como `implementada` com `especificacao.py status`.

## 7. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-ALI-DIARIO-020` | `6776edb3519d9602` |
| Cenário | `Macros acima das calorias` | `8a5da580da61e87b` |
| Cenário | `Mudar a descrição` | `94bf3e18434a4095` |
| Cenário | `Mudar só as calorias` | `cd24a8e265b1cbd6` |
| Cenário | `Mudar só um macro` | `cb7737a63174cf93` |
| Cenário | `Preencher ou apagar um macro` | `a50581d37fc9ab4f` |
| Cenário | `Valor fora do limite ao alterar` | `f916f22f58f9b5f1` |
| RN | `RN-ALI-DIARIO-023` | `97a9a082f02790ac` |
| Contrato | `codigo/contratos/nutrition/commands/UpdateDiaryEntry.v1.json` | `6464318303d48be8` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-31 | criada | gerada a partir do RF aprovado |
| 2026-12-31 | status a fazer → implementada | Claude (thread Editar cada valor do registro rápido) |
