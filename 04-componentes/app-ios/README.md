---
id: COMP-app-ios
status: rascunho
deriva_de: [03-arquitetura/02-por-componente/app-ios, 02-requisitos-nao-funcionais/02-por-componente/app-ios, ADR-0031]
afeta: [api-agente, servicos-cqrs]
atualizado: 2026-12-07
---

# app-ios
Experiência nativa do My Family Pal no iPhone e iPad, com todas as funcionalidades dos módulos ativos e o chat com o assistente.

## Resumo

| Item | Valor |
|---|---|
| Tipo | App nativo móvel |
| Stack | Swift 6.4.3 (language mode 6), SwiftUI, Swift Concurrency, Observation, URLSession; módulos SwiftPM locais (core + features); projeto Xcode via XcodeGen; testes com Swift Testing; iOS/iPadOS mínimo 26; distribuído pela App Store |
| Estrutura | Multi-modular em 2 eixos (core + features hexagonais): [`03-arquitetura/01-sistema/09-modulos-e-camadas`](../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md), ADR-0031 |
| Como rodar | `codigo/apps/app-ios`: `scripts/verify.sh` (testes dos pacotes) e `scripts/generate-project.sh` + esquema `MyFamilyPal-Dev`; detalhes no [runbook](docs/runbook/README.md) |
| Dono | A definir |
| Status | rascunho |

## Requisitos de origem

- RF: `01-requisitos-funcionais/` (todos os módulos ativos)
- RNF específicos do componente: compatibilidade (iOS 26), usabilidade-e-acessibilidade (dark mode, iPad), seguranca, `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`

## Arquitetura, RNF e código

- RNF: [`02-requisitos-nao-funcionais/02-por-componente/app-ios`](../../02-requisitos-nao-funcionais/02-por-componente/app-ios/README.md) (e os compartilhados em `02-requisitos-nao-funcionais/01-sistema`)
- Arquitetura: [`03-arquitetura/02-por-componente/app-ios`](../../03-arquitetura/02-por-componente/app-ios/README.md)
- Código: [`codigo/apps/app-ios`](../../codigo/apps/app-ios/README.md) (fundação criada na iteração 06; esta pasta tem só documentação)

## URLs por ambiente

| Ambiente | Acesso |
|---|---|
| prod | App Store (sem URL web). Consome `https://my-family-pal.com/api` e `/agent` |
| dev | TestFlight. Consome `https://dev.my-family-pal.com/api` e `/agent` |

Novos ambientes (`test.`, `performance-test.`) seguem o mesmo padrão; ambiente é parâmetro (ver `03-arquitetura/01-sistema/07-infraestrutura`).

## Notas

Invariante: Swift nativo (`AGENTS.md`, seção 1). Links de convite abrem o app por Universal Links (arquivos em `/.well-known/` servidos pela `landing-page`).

## Documentação local

- [`docs/decisoes`](docs/decisoes/README.md) e [`docs/runbook`](docs/runbook/README.md), conforme o modelo `_template-componente`.
