---
id: MEM-LOG-2026-12-07-05
iteracao: 05
status: ativo
data: 2026-12-07
executado_por: Claude Code (Opus 5.5) como coordenador + 15 sub-agentes (Opus/Sonnet)
pedido: 98-prompt/2026-12-07-001-initial-review.md
atualizado: 2026-12-07
resumo: "Revisão geral: visão, domínio, AWS, design system, estrutura"
---

# Iteração 05 — Revisão geral: visão de longo prazo, domínio, AWS, design system, estrutura

## Pedido

Itens 0 a 13 do prompt: visão de longo prazo (hub da casa), domínio `my-family-pal.com`, landing page React, mapa de domínio, IaC para dev/prod com contas AWS isoladas, Cognito com capacidades do usuário no assistente, serverless/scale-to-zero, critérios de observabilidade e feature toggles, análise comparativa de compute, versões mínimas mobile, dark mode/foldable/tablet, componentes do design system, atualização do protótipo 1, separação sistema × componente em `02` e `03`, código fora de `04`, diagrama draw.io e esta memória multi-sessão. Pedido também uma revisão holística de consistência.

## Respostas do responsável durante a iteração

| Pergunta | Resposta |
|---|---|
| "/app → react native" | Erro de instrução: o web-app é React JS normal |
| Onde fica o código | Pasta raiz `codigo/` (monorepo) |
| Onde fica o backoffice | `admin.my-family-pal.com` |

## O que foi feito

| Pasta | Mudança |
|---|---|
| `00-visao` | Visão reescrita (hub centralizador, módulos de longo prazo), proposta de valor, glossário (~50 termos), personas e jornadas, roadmap em fases 0–6 |
| `01-requisitos-funcionais` | Templates reais; módulo 01 (70 RFs de identidade, família e convites + assistente), módulos 02 alimentação, 03 saúde e 05 backoffice em primeiro rascunho; catálogo de ferramentas do assistente |
| `02-requisitos-nao-funcionais` | Separado em `01-sistema/` e `02-por-componente/`; todos os atributos com métrica e meta proposta |
| `03-arquitetura` | Separado em `01-sistema/` e `02-por-componente/`; C4 + `diagramas/arquitetura-macro.drawio`; CQRS/eventos, dados, segurança (assistente com capacidades do usuário), integrações, infraestrutura AWS, análise de compute, observabilidade; ADRs 0001–0030 |
| `04-componentes` | Só documentação; fichas de todos os componentes, incluindo `landing-page` |
| `codigo/` | Novo monorepo: `apps/`, `servicos/`, `pacotes/`, `contratos/`, `infra/` (src/tests movidos de `04`) |
| `05-design` | 23 componentes no design system (`componentes/`, `mfp-components.css`), `adaptatividade.md`, `plataformas.md`, tokens ampliados, referência visual sincronizada, marca, fluxos, conversa com assistente; protótipo 1 refeito com tokens (11 telas) |
| `06-qualidade`, `07-devops`, `08-governanca` | Rastreabilidade (146 RFs), estratégia de testes, avaliação do assistente; ambientes, CI/CD, IaC; 143 perguntas consolidadas (com estado `encaminhada`), 20 riscos, backlog em épicos, ata da iteração |
| revisão holística | Agente revisor independente alinhou metas entre RNF e observabilidade, papéis entre glossário/RF/arquitetura, catálogo de ferramentas × contratos (novos `CMD-RenewInvite`, `CMD-ConvertMinorToAdult`, `QRY-GetInviteShareLink`, `QRY-ListMyAssistantActions`), caminhos antigos e front matter; corrigiu bugs de layout em `mfp-components.css` |
| `09-memoria-multi-sessao` | Criada: regras, template, logs retroativos 01–04, este log, `RESUMO.md` |
| raiz | `AGENTS.md` e `README.md` reescritos para a nova estrutura |

## Decisões

| Decisão | Quem decidiu | Onde está registrada |
|---|---|---|
| Domínio, mapa de paths, ambientes dev/prod, AWS multi-conta, Cognito, mobile minSdk 30 / iOS 26, código em `codigo/`, landing em React | Responsável | `AGENTS.md` §1, ata `08-governanca/atas-e-decisoes/2026-12-07-iteracao-05.md` |
| Lambda + API Gateway HTTP API para CQRS; AgentCore (com PoC) para o agente; CDK TypeScript; `sa-east-1` | Proposta | ADR-0006, 0007, 0008, 0002 |
| Assistente repassa o token do usuário; autorização final no serviço | Proposta | ADR-0017 |
| CloudWatch/X-Ray/Powertools, Firebase Crashlytics/Performance, AppConfig + Remote Config | Proposta | ADR-0010 a 0014 |
| Todos os 30 ADRs | `proposto` (aguardam aprovação) | `03-arquitetura/01-sistema/02-decisoes-adr/README.md` |

## Perguntas em aberto

Consolidadas em `08-governanca/backlog/perguntas-em-aberto.md` (as mais urgentes no topo). Destaques: região AWS; Diretriz 4.8 da App Store (Sign in with Apple) × "login só Google"; inferência do LLM fora do Brasil; orçamento por ambiente; validade do convite; várias famílias por pessoa; quem pode convidar; LGPD para saúde e menores.

## Próximos passos sugeridos

1. Responsável revisar e aprovar/ajustar os ADRs 0001–0030 e as 10 perguntas mais urgentes.
2. PoC do AgentCore (`08-governanca/pesquisas`).
3. Iniciar a Fase 0: bootstrap da organização AWS e `codigo/infra`.

## Observações para a próxima sessão

- Os arquivos `98-prompt/[NOT-SENT]*` são rascunhos do responsável ainda não enviados; não os use como fonte até serem enviados.
- `99-temp/brief-iteracao-4.md` foi o brief de coordenação dos sub-agentes (ignorado pelo git; o nome "iteração 4" ali corresponde a esta iteração 05).
- O diagrama `.drawio` foi gerado por script e validado como XML, mas não aberto visualmente; pode precisar de ajuste de layout no diagrams.net.
- Próximo ADR livre: ADR-0031.
