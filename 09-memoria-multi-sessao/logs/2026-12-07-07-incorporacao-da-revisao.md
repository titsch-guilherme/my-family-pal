---
id: MEM-LOG-2026-12-07-07
iteracao: 07
status: ativo
data: 2026-12-07
executado_por: Claude Code (Opus 5.5) como coordenador + 6 sub-agentes (Opus/Sonnet)
pedido: revisão do responsável na página 99-temp/revisao-my-family-pal.html (saída em 99-temp/my-family-pal-review/, não versionada)
atualizado: 2026-12-07
resumo: "Incorporação da revisão do responsável; decisões adiadas com gatilho"
---

# Iteração 07 — Incorporação da revisão do responsável

## Pedido

O responsável revisou na página de revisão os 16 itens do pedido da iteração 05, os 5 módulos de RF, qualidade e governança, os 30 ADRs e as 33 perguntas de prioridade Alta. Pediu para incorporar o feedback e mapear em `09-memoria-multi-sessao` o que foi adiado, para retomar perto da implementação.

Base: branch `docs/iteracao-07-incorporacao-revisao`, criada a partir de `feat/iteracao-06-arquitetura-apps`. A iteração 06 rodou em paralelo num worktree e partiu do commit da iteração 05. Aplicar a revisão sobre a 06 evita conflitos de merge.

## Resultado da revisão

| Decisão | Itens |
|---|---|
| Aprovado | 41: ADRs 0001, 0003–0023, 0025–0030 e os itens do pedido (visão, domínio, landing, infra, Cognito/assistente, observabilidade, compute, adaptatividade, design system, protótipo, estrutura de arquitetura, código, arquitetura macro, memória, governança) |
| Aprovado com ressalvas | 2: versões mobile e RNF (testes com emulador/simulador só locais) |
| Alterações pedidas | 2: ADR-0002 (`us-east-1`) e qualidade (CI sem dispositivo, evidência no PR, template de PR por app, MCP do Xcode, ambiente local, estrutura de `.github/workflows`) |
| Adiado (marcado "rejeitar" com pedido de adiar) | ADR-0024 e os 5 módulos de RF |
| Perguntas | 14 respondidas, 15 sugestões aceitas, 4 adiadas (PQ-046, 050, 054, 063) |

## O que foi feito

| Pasta | Mudança |
|---|---|
| status | Script aplicou `aprovado` + `aprovado_em` em 28 ADRs e 89 documentos aprovados que a iteração 06 não alterou. O ADR-0024 foi marcado por engano (estava na lista de arquivos de um item aprovado) e voltou para `proposto` |
| `00-visao` | Público e mercado (EUA primário, Brasil secundário), en-US e pt-BR, decisões das VIS-PQ |
| `01-requisitos-funcionais` | Aviso de "revisão adiada" nos 5 módulos. Decisões das PQs aplicadas: permissões entre adultos, excluir conta (`RF-IDF-AUTH-010`), termos (`RF-IDF-AUTH-011`), aviso de menor, replicar refeição/cardápio, unidades em SI, catálogo dos EUA. Nova capacidade de custos no backoffice. Backlog `BL-IDF-AUTH-01..03` (e-mail e senha) |
| `02-requisitos-nao-funcionais` | Região, COPPA + LGPD, Budgets, i18n en-US/pt-BR e unidades, GA4 com consentimento, verificação mobile local com evidência, RBAC entre adultos |
| `03-arquitetura` | ADR-0002 reescrito (`us-east-1`, aprovado) e propagado (SCP, contas, custos, drawio); GA4 (ADR-0012) e CSP; Budgets e dashboard de custos em duas camadas; identidade (allowlist do `dev`, exclusão de conta, direção para e-mail e senha); i18n e SI em `04-dados`; USDA/Open Food Facts; seção "CI e testes" em todos os componentes; índice de ADRs |
| `03-arquitetura` (novos) | ADR-0035 (ambiente local completo) e ADR-0036 (workflows, templates de PR, testes locais com evidência, MCP do Xcode), ambos `proposto` |
| `.github/` | Template de PR padrão + 9 templates por aplicação (Definition of Done) e `workflows/README.md` com a estrutura planejada. Nenhum `.yml` ativo |
| `05-design` | Protótipo: aviso de menor no convite, "Excluir conta" no perfil. Diretrizes de i18n, tom de voz en-US, `ConsentBanner` |
| `06-qualidade`, `07-devops` | Estratégia CI × local, portão G1L de evidência, ambiente local, região, Budgets, allowlist do `dev`, avaliação do assistente no deploy para `dev` |
| `08-governanca` | 33 PQs marcadas `respondida`/`adiada`; PQ-198 a PQ-231 novas; ata `2026-12-07-revisao-do-responsavel.md`; épicos EP-14 a EP-20; riscos atualizados (RISCO-027, RISCO-028 novos) |
| `04-componentes`, `codigo` | Fichas com região, workflow, template de PR, testes locais e ambiente local; `codigo/ambiente-local/README.md` (planejado); exemplos de região em `codigo/` trocados para `us-east-1` |
| raiz | `AGENTS.md` (decisões, ADRs aprovados/adiados, regra de decisões adiadas, exceção de README em `.github/`), `.mcp.json` com o MCP do Xcode (`xcrun mcpbridge`) |
| `09-memoria-multi-sessao` | Novo `decisoes-adiadas.md` (ADI-001 a ADI-010, REV-001 a REV-005, perguntas abertas por gatilho); regras de uso no README |

## Decisões

Todas as decisões do responsável estão na ata `08-governanca/atas-e-decisoes/2026-12-07-revisao-do-responsavel.md`. As adiadas e as pendências, com gatilho de retomada, estão em `09-memoria-multi-sessao/decisoes-adiadas.md`.

## Observações para a próxima sessão

- **Ajustes de código pendentes** (nada foi implementado nesta iteração):
  - `codigo/apps/landing-page/scripts/check-architecture.ts` ainda proíbe qualquer script de terceiros; precisa aceitar o GA4 depois do consentimento (ADR-0012, `09-modulos-e-camadas`).
  - Workflows `.yml`, scripts do ambiente local e `codigo/infra/envs/*` ainda não existem.
  - As portas propostas no ADR-0035 divergem das atuais da landing e do template de serviço.
  - O teste `codigo/pacotes/web-config/tests/config.test.ts` teve só o dado de exemplo alterado (região) e não foi executado, porque não há `node_modules` neste checkout.
- **MCP do Xcode** adicionado ao `.mcp.json` do projeto (pedido do responsável). Em máquinas sem Xcode 26.3+ ele não conecta (PQ-227).
- **A página de revisão** (`99-temp/revisao-my-family-pal.html`) pode ser regenerada com `99-temp/revisao-ferramenta/build.py`. As revisões em `99-temp/my-family-pal-review/` refletem a versão da iteração 05. Para a próxima rodada (`REVISAO`), arquive essa pasta antes.
- **Iteração 06:** continua na branch `feat/iteracao-06-arquitetura-apps`. Esta branch contém tudo dela; basta integrar esta.

## REV-004: documentos aprovados que a iteração 06 alterou depois (não marcados como `aprovado`)

- **00-visao** (1): `00-visao/README.md`
- **02-requisitos-nao-funcionais** (9): `02-requisitos-nao-funcionais/01-sistema/compatibilidade/README.md`, `02-requisitos-nao-funcionais/01-sistema/manutenibilidade/README.md`, `02-requisitos-nao-funcionais/02-por-componente/api-agente/README.md`, `02-requisitos-nao-funcionais/02-por-componente/app-android/README.md`, `02-requisitos-nao-funcionais/02-por-componente/app-ios/README.md`, `02-requisitos-nao-funcionais/02-por-componente/landing-page/README.md`, `02-requisitos-nao-funcionais/02-por-componente/servicos-cqrs/README.md`, `02-requisitos-nao-funcionais/02-por-componente/web-admin-app/README.md`, `02-requisitos-nao-funcionais/02-por-componente/web-app/README.md`
- **03-arquitetura** (16): `03-arquitetura/01-sistema/01-contexto-e-visao-geral/README.md`, `03-arquitetura/01-sistema/03-cqrs-e-eventos/README.md`, `03-arquitetura/01-sistema/04-dados/README.md`, `03-arquitetura/01-sistema/05-seguranca-e-autenticacao/README.md`, `03-arquitetura/01-sistema/07-infraestrutura/analise-compute-microsservicos.md`, `03-arquitetura/01-sistema/07-infraestrutura/frontends-s3-cloudfront.md`, `03-arquitetura/01-sistema/08-observabilidade-e-feature-toggles/README.md`, `03-arquitetura/01-sistema/08-observabilidade-e-feature-toggles/padroes-obrigatorios.md`, `03-arquitetura/02-por-componente/api-agente/README.md`, `03-arquitetura/02-por-componente/app-android/README.md`, `03-arquitetura/02-por-componente/app-ios/README.md`, `03-arquitetura/02-por-componente/landing-page/README.md`, `03-arquitetura/02-por-componente/servicos-cqrs/README.md`, `03-arquitetura/02-por-componente/web-admin-app/README.md`, `03-arquitetura/02-por-componente/web-app/README.md`, `03-arquitetura/README.md`
- **04-componentes** (16): `04-componentes/README.md`, `04-componentes/_template-componente/README.md`, `04-componentes/api-agente/README.md`, `04-componentes/app-android/README.md`, `04-componentes/app-android/docs/runbook/README.md`, `04-componentes/app-ios/README.md`, `04-componentes/app-ios/docs/runbook/README.md`, `04-componentes/landing-page/README.md`, `04-componentes/landing-page/docs/runbook/README.md`, `04-componentes/servicos-cqrs/README.md`, `04-componentes/servicos-cqrs/_template-servico/docs/README.md`, `04-componentes/web-admin-app/README.md`, `04-componentes/web-admin-app/docs/runbook/README.md`, `04-componentes/web-app/README.md`, `04-componentes/web-app/docs/decisoes/README.md`, `04-componentes/web-app/docs/runbook/README.md`
- **05-design** (2): `05-design/design-system/README.md`, `05-design/design-system/plataformas.md`
- **07-devops** (2): `07-devops/README.md`, `07-devops/ci-cd/README.md`
- **08-governanca** (3): `08-governanca/atas-e-decisoes/README.md`, `08-governanca/backlog/README.md`, `08-governanca/riscos/README.md`
- **09-memoria-multi-sessao** (1): `09-memoria-multi-sessao/RESUMO.md`
- **AGENTS.md** (1): `AGENTS.md`
- **README.md** (1): `README.md`
- **codigo** (20): `codigo/README.md`, `codigo/apps/README.md`, `codigo/apps/app-android/README.md`, `codigo/apps/app-ios/README.md`, `codigo/apps/landing-page/README.md`, `codigo/apps/web-admin-app/README.md`, `codigo/apps/web-app/README.md`, `codigo/contratos/README.md`, `codigo/infra/README.md`, `codigo/pacotes/README.md`, `codigo/pacotes/design-tokens/README.md`, `codigo/pacotes/ui-web/README.md`, `codigo/servicos/README.md`, `codigo/servicos/api-agente/README.md`, `codigo/servicos/api-agente/src/README.md`, `codigo/servicos/api-agente/tests/README.md`, `codigo/servicos/servicos-cqrs/README.md`, `codigo/servicos/servicos-cqrs/servico-alimentacao/README.md`, `codigo/servicos/servicos-cqrs/servico-identidade-familia/README.md`, `codigo/servicos/servicos-cqrs/servico-saude/README.md`

Removidos pela iteração 06 (não precisam de revisão): 14 arquivos `src/README.md`/`tests/README.md` de `codigo/apps/*` e do `_template-servico`, substituídos pela estrutura real de código.
