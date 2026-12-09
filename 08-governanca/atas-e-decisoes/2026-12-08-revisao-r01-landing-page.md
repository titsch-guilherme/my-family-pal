---
id: GOV-ATA-2026-12-08-REV-LND-R01
status: rascunho
deriva_de: [10-revisoes-de-requisitos/06-landing-page/revisoes/2026-12-08-r01/resumo.md, 10-revisoes-de-requisitos/06-landing-page/revisoes/2026-12-08-r01/decisoes.json, 08-governanca/backlog/perguntas-em-aberto.md]
afeta: [AGENTS.md, 01-requisitos-funcionais/06-landing-page, 01-requisitos-funcionais/README.md, 01-requisitos-funcionais/_template-modulo, 02-requisitos-nao-funcionais, 03-arquitetura, 04-componentes/landing-page, 06-qualidade/rastreabilidade, 08-governanca/backlog, codigo/apps/landing-page]
atualizado: 2026-12-08
---

# Ata da revisão r01 do módulo `06-landing-page` (2026-12-08)

O responsável revisou o módulo na rodada [`2026-12-08-r01`](../../10-revisoes-de-requisitos/06-landing-page/revisoes/2026-12-08-r01/resumo.md): **102 itens aprovados e 2 rejeitados**, de 104. A propagação automática (RFs, ADR-0037 e design em `3-aprovado`) foi feita pelo script; esta ata registra as ações manuais e o retrabalho.

## 1. Decisões do responsável

### 1.1 Aprovados

| Item | Decisão |
|---|---|
| Módulo | `MOD-LND` aprovado |
| Capacidades | `consentimento-de-cookies`, `idioma-e-regiao`, `lista-de-espera`, `pagina-inicial`, `pagina-nao-encontrada` e `recursos` aprovadas (`status: aprovado`). `conteudo-legal` foi **rejeitada** e fica `proposto` |
| RFs | Todos os RFs aprovados, menos `RF-LND-LEGAL-004` (rejeitado) |
| ADRs | 0003, 0004, 0012 a 0015, 0017, 0023, 0027, 0032 e **0037** aprovados |
| Design | Componentes, telas e fluxos da landing aprovados (casa em `05-design`) |

### 1.2 Perguntas em aberto (LND-P-01 a LND-P-13)

Todas aprovadas. Registradas no README do módulo (coluna "Decisão") e em [`perguntas-em-aberto.md`](../backlog/perguntas-em-aberto.md).

| Pergunta | PQ | Decisão |
|---|---|---|
| LND-P-01 | PQ-009, PQ-232 | Texto do responsável: a landing entra **antes** do lançamento, no modo lista de espera, e é o **primeiro artefato lançado**. Armazenamento conforme a arquitetura atual (ADR-0037); inscrição **sem data de vencimento**; aviso de lançamento será definido por **requisito futuro** (nova PQ-238) |
| LND-P-02 | PQ-233 | Seguir a sugestão (en-US sem prefixo, pt-BR sob `/pt-br/`, sem redirecionamento automático), com os slugs em inglês (seção 1.3) |
| LND-P-03 | PQ-234 | Texto do responsável: contato público `support@my-family-pal.com` |
| LND-P-04 | PQ-235 | Seguir a sugestão (sem prova social sem fonte real) |
| LND-P-05 a LND-P-13 | PQ-003 (parte), PQ-236, PQ-237, PQ-179 e PQ-205 (parte), PQ-178 (parte), PQ-201 (parte), PQ-077 (parte), PQ-004 (parte), PQ-180 | Aprovadas sem comentário: vale a sugestão registrada |

### 1.3 Rejeitados e retrabalho

| Item | Feedback do responsável | Retrabalho |
|---|---|---|
| `CAP-LND-LEGAL` | Todas as URLs devem ser em inglês, com efeito em todos os requisitos | Rotas da landing em inglês em RFs, regras, fluxos, matriz, arquitetura, ficha, RNF, ADR-0037, backlog e código: `/recursos/` → `/features/`, `/privacidade/` → `/privacy/`, `/termos/` → `/terms/`, `/excluir-conta/` → `/delete-account/`; pt-BR sob `/pt-br/` com os mesmos slugs. Âncoras também em inglês (`#dependents`, `#how-it-works`, `#modules`, `#assistant`, `#privacy`, `#faq`, `#family`, `#nutrition`, `#health-and-fitness`) |
| `RF-LND-LEGAL-004` | URLs em inglês; português é só um idioma de apresentação e o secundário no app; revisar os guias de requisitos e de design; EUA é o mercado primário; **requisito HARD: todo o código é gerado em inglês** | Regra HARD no `AGENTS.md` (decisões de 2026-12-08, regras gerais e checklist); `RNF-MANUT-015` (código em inglês) e `RNF-I18N-010` (URLs em inglês, en-US primário); guias de requisitos (`01-requisitos-funcionais/README.md`, `_template-modulo`); contato `support@my-family-pal.com` na página de exclusão. Identificadores antigos em português no código e nos tokens ficam na PQ-239. Guias de design: casa em `05-design`, tratados em paralelo pelo agente de design |

### 1.4 Aprovado com comentário

| Item | Comentário | O que foi feito |
|---|---|---|
| `RF-LND-LEGAL-001` | O requisito deve ser agnóstico de ambiente e funcionar também no `dev` | Cenários com `{domínio do ambiente}`; novo cenário "Mesmo comportamento em todos os ambientes"; o cenário "Texto provisório não vai a prod" virou "Texto provisório identificado"; `RN-LND-LEGAL-002` reescrita. O RF estava aprovado: a mudança **invalida a aprovação** e ele volta na próxima rodada |

## 2. Ajustes feitos para refletir as decisões (sem nova aprovação)

- Lista de espera (LND-P-01): `RF-LND-ESPERA-006` passou a "Fim do modo lista de espera e retenção da inscrição" (inscrição confirmada sem vencimento; aviso fora do requisito); `RN-LND-ESPERA-006` e `-008`, estados e fluxo `FL-LND-ESPERA-03` ajustados; ADR-0037 (título, seções 1, 2, 3, 4 e 8, consequências e perguntas) e catálogo `catalogo-lista-de-espera.md` com `CMD-StartWaitlistLaunchNotice` e `EVT-WaitlistLaunchNotice*` **reservados**.
- Termo "menor" trocado por "dependente" na landing, seguindo a aprovação do módulo 01 (ex.: `RF-LND-INICIO-007` "Privacidade e dependentes"; âncora `#dependents`).
- Marcas `[sugestão LND-P-NN]` retiradas dos títulos de RF e de cenários; nas origens viraram "(decidido em 2026-12-08, LND-P-NN)".
- Código (`codigo/apps/landing-page`): rotas `/features/`, `/privacy/`, `/terms/`, sitemap, ids de seção e de conteúdo em inglês; teste que falha com slug em português.

## 3. Pontos de atenção

- **Aprovações invalidadas por este retrabalho** (além das que a auditoria já marcava antes dele): `RF-LND-COOKIES-005`, `RF-LND-LEGAL-001`, `-002`, `RF-LND-IDIOMA-002` a `-005`, `RF-LND-ESPERA-001` a `-006`, `RF-LND-INICIO-003`, `-007`, `-009`, `-011`, `RF-LND-INEXISTENTE-001`, `-002`, `RF-LND-RECURSOS-001`, `-002`; também mudaram de novo `MOD-LND`, as capacidades e o ADR-0037. O `reabrir --propagar` não foi rodado: fica para o OK do responsável.
- ADR-0037 estava aprovado e foi editado para refletir a decisão do próprio responsável em LND-P-01. A regra do projeto é não editar ADR aprovado; o ajuste está marcado no topo do ADR e ele volta na próxima rodada. Se o responsável preferir, o ajuste vira um ADR novo que substitui as seções afetadas.
- Interpretação registrada: "sem data de vencimento" vale para a inscrição **confirmada**. A inscrição **pendente** (sem confirmação) continua descartada quando o link de 7 dias vence, porque não há consentimento confirmado.
- Telas e fluxos citam rotas antigas (`/privacidade/`, `/excluir-conta/`, `#menores`) e o e-mail de aviso de lançamento: atualização a cargo do trabalho em `05-design`.

## 4. Próximos passos

1. Responsável: confirmar o `reabrir 06-landing-page --propagar` e a rodada r02 com o retrabalho.
2. Requisito futuro do aviso de lançamento (PQ-238), antes da publicação nas lojas.
3. Renomear identificadores em português que restam no código e nos tokens (PQ-239).
4. Implementar no código `/delete-account/`, `/waitlist/confirm`, `/waitlist/leave` e o prefixo `/pt-br/`.
