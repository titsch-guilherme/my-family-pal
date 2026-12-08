---
id: ESP-RF-IDF-MEMBRO-010-api-agente
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-IDF-MEMBRO-010
componente: api-agente
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/cadastro-de-membros/historias-de-usuario, 10-revisoes-de-requisitos/01-identidade-e-familia]
afeta: [api-agente]
base: 4491018c2a082648
atualizado: 2026-12-08
---

# RF-IDF-MEMBRO-010 · api-agente — Ações conforme papel, em todos os canais

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-IDF-MEMBRO-010](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/cadastro-de-membros/historias-de-usuario/README.md#rf-idf-membro-010--ações-conforme-papel-em-todos-os-canais) · capacidade `cadastro-de-membros` · visão do RF: [README](README.md) · fila: [_por-componente/api-agente.md](../../_por-componente/api-agente.md)

> Como membro, quero ver só as ações que posso fazer, e ter a mesma regra no assistente, para não tentar algo que vai falhar e para que ninguém faça pelo assistente o que não poderia fazer pela tela.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-08-r02 (2026-12-08) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Pré-requisito do componente | ⚠️ | Criar o código da `api-agente` (hoje só README): esqueleto hexagonal como o dos serviços, autenticação própria e o registro de ferramentas (ADR-0017, ADR-0024 adiado: o provedor de LLM fica atrás de uma porta). |

**Pronta**, depois de tratar os avisos ⚠️ acima.

## 2. Onde implementar

- **Componente:** `codigo/servicos/api-agente/` (só README: o código nasce com o primeiro RF do assistente); rota `/agent`.
- **Ferramentas:** uma por linha da tabela abaixo, registradas no [catálogo de ferramentas](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/catalogo-de-ferramentas/README.md). A ferramenta só chama contratos CQRS publicados, com o token do usuário do chat (invariante 4, ADR-0017).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/api-agente](../../../../03-arquitetura/02-por-componente/api-agente/README.md) · [04-componentes/api-agente](../../../../04-componentes/api-agente/README.md).

## 3. Contratos

Sem contrato próprio. Matriz: autorização em todos os CMD/QRY.

## 4. Ferramentas do assistente

Nenhuma ferramenta do assistente cita este RF.

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-IDF-MEMBRO-012` | As ações permitidas a cada papel seguem a matriz de permissões abaixo. **Entre adultos não há restrição de visibilidade nem de edição:** todo adulto ativo (administrador ou membro) vê e edita as informações dos outros adultos nos módulos 02 e 03 (metas, cardápio, treinos, objetivos, progresso, medidas), sem delegação nem consentimento por escopo (decidido em 2026-12-07, PQ-028 e PQ-144). Dependentes continuam com os responsáveis. A exceção é a identidade da conta: o nome de exibição e a conta Google de um adulto só ele altera (`RN-IDF-MEMBRO-010`). |
| `RN-IDF-MEMBRO-013` | A matriz vale para todos os canais (app Android, app iOS, web-app e assistente). A interface esconde o que não é permitido, mas a autoridade final é o serviço que executa a ação, que recusa qualquer ação fora da matriz. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/cadastro-de-membros/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-CQRS-SEG-001](../../../../02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs/README.md), [RNF-AGENTE-SEG-001](../../../../02-requisitos-nao-funcionais/02-por-componente/api-agente/README.md), [RNF-AGENTE-SEG-004](../../../../02-requisitos-nao-funcionais/02-por-componente/api-agente/seguranca-do-agente/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0017](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0017-assistente-com-capacidades-do-usuario.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Nível | Teste esperado |
|---|---|---|---|
| C01 Interface esconde ações não permitidas | cobre se o pedido vier pelo assistente | unidade + avaliação | `codigo/servicos/api-agente/tests/tools/rf-idf-membro-010.test.ts` |
| C02 Servidor recusa mesmo sem a interface | cobre se o pedido vier pelo assistente | unidade + avaliação | `codigo/servicos/api-agente/tests/tools/rf-idf-membro-010.test.ts` |
| C03 Mesma regra no assistente | cobre se o pedido vier pelo assistente | unidade + avaliação | `codigo/servicos/api-agente/tests/tools/rf-idf-membro-010.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-IDF-MEMBRO-010] <título do cenário>`, para `grep -r RF-IDF-MEMBRO-010 codigo/` achar todos.

- **Níveis:** unidade da ferramenta (permissão, confirmação, mapeamento para o contrato) e avaliação do assistente (conjunto em `06-qualidade/avaliacao-do-assistente`). Onde roda: CI ci-api-agente · dev (avaliação) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Verificar antes do PR:** `pnpm --filter <pacote da api-agente> typecheck test lint` (a criar com o código) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** `06-qualidade/validacoes/01-identidade-e-familia/cadastro-de-membros/RF-IDF-MEMBRO-010.md` (ainda não criado). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-IDF-MEMBRO-010 --componentes id-fam,agente,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `agente`), acrescenta a execução e, no fim, `revalidar` e `indice 01-identidade-e-familia --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/api-agente.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-IDF-MEMBRO-010` | `b545fd749c1c6927` |
| Cenário | `Interface esconde ações não permitidas` | `38772e31609e8678` |
| Cenário | `Mesma regra no assistente` | `158567a21fd10d85` |
| Cenário | `Servidor recusa mesmo sem a interface` | `5ffaba13f518a578` |
| RN | `RN-IDF-MEMBRO-012` | `381815c0c6cf9a74` |
| RN | `RN-IDF-MEMBRO-013` | `04e7ef5e5b250112` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-08 | criada | gerada a partir do RF aprovado |
