---
id: CAP-LND-INICIO
status: aprovado
deriva_de: [01-requisitos-funcionais/06-landing-page, 00-visao/proposta-de-valor, 00-visao/personas-e-jornadas, 00-visao/roadmap]
afeta: [landing-page, web-app]
atualizado: 2026-12-09
---

# pagina-inicial

## Resumo

A página inicial (`/`) explica o My Family Pal a quem chega pela primeira vez e leva essa pessoa ao próximo passo: baixar o app na loja, usar no navegador ou, enquanto o app não está nas lojas (modo lista de espera, em que a landing é lançada, LND-P-01), deixar o e-mail. A página apresenta só o que a fase vigente entrega e deixa o resto em "Em breve", para não prometer mais do que existe (`VIS-JOR-01`, etapa 1).

Ordem das seções: cabeçalho, proposta de valor (hero) com a chamada principal, como funciona em 3 passos, módulos, destaque do assistente, privacidade e dependentes, em breve, perguntas frequentes, chamada final e rodapé.

## Atores

Visitante, usuário existente (usa "Entrar"), equipe do produto (mantém o conteúdo).

## Requisitos

| ID | Título | Origem | Status |
|---|---|---|---|
| RF-LND-INICIO-001 | Cabeçalho: logotipo, navegação, idioma e "Entrar" | pedido (iteração 2026-12-08) | aprovado |
| RF-LND-INICIO-002 | Proposta de valor e chamada principal (hero) | pedido; `00-visao/proposta-de-valor` | aprovado |
| RF-LND-INICIO-003 | Obter o app conforme o dispositivo | pedido; (decidido em 2026-12-08, LND-P-07, LND-P-09) | aprovado |
| RF-LND-INICIO-004 | Como funciona em 3 passos | pedido; `VIS-JOR-01`, `VIS-JOR-02`, `VIS-JOR-03` | aprovado |
| RF-LND-INICIO-005 | Módulos do produto | pedido; `00-visao/roadmap` | aprovado |
| RF-LND-INICIO-006 | Destaque do assistente AI Native | pedido; `VIS-PRI-03` | aprovado |
| RF-LND-INICIO-007 | Privacidade e dependentes | pedido; `VIS-PRI-05` | aprovado |
| RF-LND-INICIO-008 | Em breve: módulos futuros | pedido; (decidido em 2026-12-08, LND-P-06) | aprovado |
| RF-LND-INICIO-009 | Perguntas frequentes | pedido; (decidido em 2026-12-08, LND-P-08) | aprovado |
| RF-LND-INICIO-010 | Chamada final | pedido | aprovado |
| RF-LND-INICIO-011 | Rodapé | pedido; (decidido em 2026-12-08, LND-P-03) | aprovado |

## Documentos

- [Histórias de usuário](historias-de-usuario/README.md)
- [Regras de negócio](regras-de-negocio/README.md)
- [Fluxos](fluxos/README.md)
- [Uso via assistente](uso-via-assistente/README.md)

## Relações

- Design: tela `05-design/telas/3-aprovado/landing-page/LandingInicio/`; fluxo `05-design/fluxos/3-aprovado/landing-page/01-visitante-ate-o-app/`; marca e logotipo ("quatro blocos", ADR-0080) em `05-design/marca`.
- RNF: `RNF-LANDING-DESEMP-001`, `RNF-LANDING-DESEMP-002`, `RNF-LANDING-SEO-001`, `RNF-LANDING-USAB-001`, `RNF-LANDING-I18N-001` em [`02-requisitos-nao-funcionais/02-por-componente/landing-page`](../../../../02-requisitos-nao-funcionais/02-por-componente/landing-page/README.md).
- Arquitetura: [`03-arquitetura/02-por-componente/landing-page`](../../../../03-arquitetura/02-por-componente/landing-page/README.md), ADR-0003, ADR-0004, ADR-0032.
- Validação: `06-qualidade/validacoes/06-landing-page/pagina-inicial/` (um registro por RF implementado; mudança em RF, regra, tela ou fluxo já validado → `validacao.py impacto` e revalidação, ver `01-requisitos-funcionais/README.md`).
