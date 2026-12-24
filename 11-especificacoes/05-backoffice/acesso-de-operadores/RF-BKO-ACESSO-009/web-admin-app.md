---
id: ESP-RF-BKO-ACESSO-009-web-admin-app
status: a fazer   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: bloqueada   # gerado
responsavel: 
rf: RF-BKO-ACESSO-009
componente: web-admin-app
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/acesso-de-operadores/historias-de-usuario, 10-revisoes-de-requisitos/05-backoffice]
afeta: [web-admin-app]
base: bba951c38849fdc1
atualizado: 2026-12-24
---

# RF-BKO-ACESSO-009 · web-admin-app — Operador de teste, só em dev

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas a cada geração; escreva só em "Notas de implementação"._

**Requisito:** [RF-BKO-ACESSO-009](../../../../01-requisitos-funcionais/05-backoffice/capacidades/acesso-de-operadores/historias-de-usuario/README.md#rf-bko-acesso-009--operador-de-teste-só-em-dev) · capacidade `acesso-de-operadores` · visão do RF: [README](README.md) · fila: [_por-componente/web-admin-app.md](../../_por-componente/web-admin-app.md)

> Como teste automatizado, quero criar um operador antes de abrir o painel e apagá-lo no fim, para provar o login e a gestão da equipe no ambiente real, sem usar a conta de ninguém.

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| RF aprovado na revisão (sem mudança depois) | ⛔ | aprovado e alterado depois |
| Auditoria de prontidão do RF | ⛔ | Requisito aprovado: aprovado em 2026-12-24-r14 e alterado depois: aprovação invalidada; `reabrir --propagar` volta o status (doc: `aprovado`). |
| Telas em `3-aprovado` | ⚠️ | RF sem tela desenhada (confirme se a interface é do sistema) |
| Componentes do design system em `3-aprovado` | ✅ | 0 componentes |
| Schemas dos contratos em `codigo/contratos` | ✅ | 2 publicados |

**Bloqueada:** resolva os itens ⛔ antes de começar.

## 2. Onde implementar

- **Módulo:** módulo `acesso-de-operadores` em `codigo/apps/web-admin-app/src/modules/acesso-de-operadores/` (a criar pela receita de 09-modulos-e-camadas §6).
- **Camadas:** `{domain,application,adapters/outbound,adapters/inbound,di}`. `domain` com entidades e portas; `application` com um caso de uso por intenção; `adapters/outbound` com o cliente HTTP do contrato e um fake; `adapters/inbound` com estado de tela (UDF) e a tela; `di` com a composição.
- **Regras de arquitetura:** [09-modulos-e-camadas §3.3](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#33-regras-obrigatórias-e-verificáveis) (R1 a R7). Navegação para outro domínio só por `core:navigation`.
- **Arquitetura do componente:** [03-arquitetura/02-por-componente/web-admin-app](../../../../03-arquitetura/02-por-componente/web-admin-app/README.md) · ficha [04-componentes/web-admin-app](../../../../04-componentes/web-admin-app/README.md).

## 3. Contratos

| Contrato | Papel neste componente | Schema | Catálogo |
|---|---|---|---|
| `CMD-CreateTestOperator` | envia (`POST`, com `Idempotency-Key` por tentativa) | [CreateTestOperator.v1.json](../../../../codigo/contratos/backoffice/commands/CreateTestOperator.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) |
| `CMD-DeleteTestOperator` | envia (`POST`, com `Idempotency-Key` por tentativa) | [DeleteTestOperator.v1.json](../../../../codigo/contratos/backoffice/commands/DeleteTestOperator.v1.json) | [catálogo](../../../../03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-administrativo.md) |

Implemente contra o **fake** do contrato (`adapters/outbound`) para não depender do serviço; a integração real entra no teste E2E do RF depois que o serviço estiver em `implementada`. Tipos e paths vêm de `@mfp/contracts`.

## 4. Interface: telas, design system e fluxos

Nenhuma tela desenhada liga este RF (interface do sistema ou comportamento sem tela).

**Sempre:** textos em recurso traduzível en-US e pt-BR ([internacionalização](../../../../05-design/design-system/internacionalizacao.md)), quatro tamanhos de tela com ActionDock na ação primária ([adaptatividade](../../../../05-design/design-system/adaptatividade.md)), temas claro e escuro, tokens de [plataformas.md](../../../../05-design/design-system/plataformas.md).

## 5. Regras de negócio

| Regra | Texto |
|---|---|
| `RN-BKO-ACESSO-010` | **Operador de teste:** só existe em ambiente com contas de teste ligadas na infraestrutura, nunca em prod. Nasce por `CMD-CreateTestOperator`, com a chave de teste do E2E (`x-mfp-test-key`), e o servidor gera o e-mail, `e2e-<id>@my-family-pal.com`. O prefixo `e2e-` é reservado: nenhuma mensagem é enviada a ele. Há no máximo 20 vivos, e cada criação apaga antes os que têm mais de 24 horas. |
| `RN-BKO-ACESSO-011` | **Separação:** operador de teste só vê, convida e muda operadores de teste, e operador real só vê, convida e muda operadores reais. A regra do último administrador conta cada grupo em separado. Fora isso, o operador de teste segue as mesmas regras de login, papel, prazo e trilha. |

Fonte: [regras de negócio da capacidade](../../../../01-requisitos-funcionais/05-backoffice/capacidades/acesso-de-operadores/regras-de-negocio/README.md).

## 6. Qualidade exigida

- **RNF:** [RNF-SEG-019](../../../../02-requisitos-nao-funcionais/01-sistema/seguranca/README.md), [RNF-MANUT-016](../../../../02-requisitos-nao-funcionais/01-sistema/manutenibilidade/README.md) (mais os transversais da matriz: RNF-SEG-008, RNF-OBS-001, RNF-OBS-003, RNF-USAB-001, RNF-USAB-003, RNF-COMPAT-004).
- **ADRs:** [ADR-0060](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0060-identidade-dos-operadores-sso-passkey-e-mfa.md) (aprovado), [ADR-0066](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0066-e2e-caixa-preta-e-login-de-teste.md) (aprovado).

## 7. Critérios de aceite → testes

| Critério | Sugestão | Camada (casos de teste do RF) | Teste esperado |
|---|---|---|---|
| C01 Criado pelo pré-voo | provável N/A | E2E | `codigo/apps/web-admin-app/tests/rf-bko-acesso-009.test.tsx` |
| C02 Chave ausente ou errada | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/apps/web-admin-app/tests/rf-bko-acesso-009.test.tsx` |
| C03 Grupos separados | cobre | E2E | `codigo/apps/web-admin-app/tests/rf-bko-acesso-009.test.tsx` |
| C04 Apagar no fim | provável N/A | E2E | `codigo/apps/web-admin-app/tests/rf-bko-acesso-009.test.tsx` |
| C05 Teto e limpeza | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/apps/web-admin-app/tests/rf-bko-acesso-009.test.tsx` |
| C06 Não existe em prod | provável N/A | — (sem caso neste componente: `N/A — motivo` no registro) | `codigo/apps/web-admin-app/tests/rf-bko-acesso-009.test.tsx` |

"Sugestão" é um palpite pelo texto do cenário: confirme. O que este componente não cobrir vira `N/A — motivo` na linha dele no registro. Cada teste se chama `[RF-BKO-ACESSO-009] <título do cenário>`, para `grep -r RF-BKO-ACESSO-009 codigo/` achar todos.

- **Níveis:** unidade e componente (Vitest + Testing Library) em `tests/`. Onde roda: CI ci-web-admin-app ([estratégia de testes](../../../../06-qualidade/estrategia-de-testes/README.md)).
- **Camadas:** a coluna Camada vem da tabela **Casos de teste** do RF, aprovada na revisão. Cada caso precisa de um teste nessa camada (no registro, a coluna `Nível` começa pelo nome da camada), e a auditoria de desenvolvimento confere.
- **Verificar antes do PR:** `pnpm --filter @mfp/web-admin-app run "/^(typecheck|test|lint|build)$/"` (em `codigo/`) ([comandos de verificação](../../../../07-devops/README.md#comandos-de-verificação-o-mesmo-que-o-ci-roda)).
- **Registro de validação:** [RF-BKO-ACESSO-009.md](../../../../06-qualidade/validacoes/05-backoffice/acesso-de-operadores/RF-BKO-ACESSO-009.md). Se não existir, o primeiro PR de código do RF cria com todos os componentes: `python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo RF-BKO-ACESSO-009 --componentes bko,admin`. Cada componente preenche as próprias linhas (`Componente` = `admin`), acrescenta a execução e, no fim, `revalidar` (`/validar-requisito`).
- **Definition of Done:** [template de PR do componente](../../../../.github/PULL_REQUEST_TEMPLATE/web-admin-app.md); marque esta spec como `implementada` com `especificacao.py status`.

## 8. Base desta spec

Hash de cada artefato de que a spec deriva (mesmo hash das revisões e validações). Se mudar, a spec fica desatualizada.

| Tipo | Artefato | Hash |
|---|---|---|
| RF | `RF-BKO-ACESSO-009` | `e5c6578407c8eee5` |
| Cenário | `Apagar no fim` | `a2a9a2cabf8a3ed4` |
| Cenário | `Chave ausente ou errada` | `0117b6fa0288e0a1` |
| Cenário | `Criado pelo pré-voo` | `1cf62cb1edec0ab9` |
| Cenário | `Grupos separados` | `3041f35e3af48b81` |
| Cenário | `Não existe em prod` | `9deb7ae5f9d631ef` |
| Cenário | `Teto e limpeza` | `945229601df65be8` |
| RN | `RN-BKO-ACESSO-010` | `299a18c718f50ec6` |
| RN | `RN-BKO-ACESSO-011` | `70c3902d1d618dac` |
| Contrato | `codigo/contratos/backoffice/commands/CreateTestOperator.v1.json` | `eeae2f19645f898d` |
| Contrato | `codigo/contratos/backoffice/commands/DeleteTestOperator.v1.json` | `3b64772dc5a245c1` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
Escreva aqui decisões locais, desvios, links de PR e o que o próximo implementador precisa saber. Esta seção não é reescrita.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-24 | criada | gerada a partir do RF aprovado |
| 2026-12-24 | base alterada | RF `RF-BKO-ACESSO-009` (8c090ce0→e5c65784) |
