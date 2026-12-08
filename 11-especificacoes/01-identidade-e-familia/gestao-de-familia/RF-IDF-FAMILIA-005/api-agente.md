---
id: ESP-RF-IDF-FAMILIA-005-api-agente
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
rf: RF-IDF-FAMILIA-005
componente: api-agente
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/gestao-de-familia/historias-de-usuario, 10-revisoes-de-requisitos/01-identidade-e-familia]
afeta: [api-agente]
base: 7e03907b1b7aecc1
atualizado: 2026-12-08
---

# RF-IDF-FAMILIA-005 · api-agente — Deixar de ser administrador (rebaixar)

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-IDF-FAMILIA-005](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/gestao-de-familia/historias-de-usuario/README.md#rf-idf-familia-005--deixar-de-ser-administrador-decidido-em-2026-12-07-pq-024) · capacidade `gestao-de-familia` · visão do RF: [README](README.md) · fila: [_por-componente/api-agente.md](../../_por-componente/api-agente.md)

> Como administrador, quero retirar o papel de administrador de alguém (ou o meu), para ajustar quem gerencia a família.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ✅ | aprovado na rodada 2026-12-08-r02 (2026-12-08) |
| Auditoria de prontidão do RF | ✅ | sem falhas |
| Schemas dos contratos em `codigo/contratos` | ✅ | 1 publicados |
| Pré-requisito do componente | ⚠️ | Criar o código da `api-agente` (hoje só README): esqueleto hexagonal como o dos serviços, autenticação própria e o registro de ferramentas (ADR-0017, ADR-0024 adiado: o provedor de LLM fica atrás de uma porta). |
| Perguntas em aberto ligadas ao RF | ✅ | todas decididas: IDF-P-03 |

**Pronta**, depois de tratar os avisos ⚠️ acima.

## 2. Onde implementar

- **Componente:** `codigo/servicos/api-agente/` (só README: o código nasce com o primeiro RF do assistente); rota `/agent`.
- **Ferramentas:** uma por linha da tabela abaixo, registradas no [catálogo de ferramentas](../../../../01-requisitos-funcionais/04-assistente-ia/capacidades/catalogo-de-ferramentas/README.md). A ferramenta só chama contratos CQRS publicados, com o token do usuário do chat (invariante 4, ADR-0017).
- **Arquitetura e ficha:** [03-arquitetura/02-por-componente/api-agente](../../../../03-arquitetura/02-por-componente/api-agente/README.md) · [04-componentes/api-agente](../../../../04-componentes/api-agente/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-ChangeMemberRole` | ferramenta chama (`POST`, com `Idempotency-Key` por tentativa) | [ChangeMemberRole.v1.json](../../../../codigo/contratos/family/commands/ChangeMemberRole.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md) |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `@mfp/contracts`.

## 4. Ferramentas do assistente

| Ferramenta | Tipo | O que faz | Quem pode usar | Confirmação |
|---|---|---|---|---|
| `revoke_admin_role` | command | Retira o papel de administrador (de outro ou de si) | administrador | simples |

Fonte: [uso via assistente da capacidade](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/gestao-de-familia/uso-via-assistente/README.md) (exemplos de pedido e limites). Avaliação: [avaliação do assistente](../../../../06-qualidade/avaliacao-do-assistente/README.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-IDF-FAMILIA-001` | Toda família tem sempre pelo menos um administrador ativo. Nenhuma ação (rebaixar, remover, sair) pode deixar a família sem administrador, exceto a exclusão da família por `RN-IDF-FAMILIA-009`. |
| `RN-IDF-FAMILIA-005` | Só administradores mudam papéis. Pode ser promovido a administrador apenas adulto Ativo com conta Google; dependente (com ou sem conta) e pendente nunca são administradores. Um administrador pode rebaixar outro ou a si mesmo, respeitando `RN-IDF-FAMILIA-001`. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/01-identidade-e-familia/capacidades/gestao-de-familia/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-CQRS-SEG-001](../../../../02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0015](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0015-identidade-cognito-com-google-federado.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Nível | Teste esperado |
|---|---|---|---|
| C01 Rebaixar outro administrador | cobre se o pedido vier pelo assistente | unidade + avaliação | `codigo/servicos/api-agente/tests/tools/rf-idf-familia-005.test.ts` |
| C02 Último administrador | cobre se o pedido vier pelo assistente | unidade + avaliação | `codigo/servicos/api-agente/tests/tools/rf-idf-familia-005.test.ts` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-IDF-FAMILIA-005] <título do cenário>`, para `grep -r RF-IDF-FAMILIA-005 codigo/` achar todos.

- **Níveis:** unidade da ferramenta (permissão, confirmação, mapeamento para o contrato) e avaliação do assistente (conjunto em `06-qualidade/avaliacao-do-assistente`). Onde roda: CI ci-api-agente · dev (avaliação) ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Verificar antes do PR:** `pnpm --filter <pacote da api-agente> typecheck test lint` (a criar com o código) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** `06-qualidade/validacoes/01-identidade-e-familia/gestao-de-familia/RF-IDF-FAMILIA-005.md` (ainda não criado). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-IDF-FAMILIA-005 --componentes id-fam,agente,and,ios,web`. Cada componente preenche as próprias linhas (`Componente` = `agente`), acrescenta a execução e, no fim, `revalidar` e `indice 01-identidade-e-familia --matriz` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/api-agente.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-IDF-FAMILIA-005` | `d3df65758f8a8254` |
| Cenário | `Rebaixar outro administrador` | `613154ec0f73f5ec` |
| Cenário | `Último administrador` | `8139d1ab9ee2ab8f` |
| RN | `RN-IDF-FAMILIA-001` | `531fe3d9482f843e` |
| RN | `RN-IDF-FAMILIA-005` | `b1359f86392d270e` |
| Contrato | `codigo/contratos/family/commands/ChangeMemberRole.v1.json` | `c5357a6350380d02` |
| Contrato | `codigo/contratos/family/events/MemberRoleChanged.v1.json` | `6ae7d9fe1b2c8f64` |
| Ferramenta | `revoke_admin_role` | `cf83ebac40235a34` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-08 | criada | gerada a partir do RF aprovado |
