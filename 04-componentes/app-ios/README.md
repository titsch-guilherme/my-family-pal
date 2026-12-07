---
id: COMP-app-ios
status: rascunho
deriva_de: [03-arquitetura/02-por-componente/app-ios, 02-requisitos-nao-funcionais/02-por-componente/app-ios, 03-arquitetura/01-sistema/09-modulos-e-camadas, ADR-0022, ADR-0031]
afeta: [api-agente, servicos-cqrs]
atualizado: 2026-12-07
---

# app-ios

Experiência nativa do My Family Pal no iPhone e iPad, com todas as funcionalidades dos módulos ativos e o chat com o assistente.

## Resumo

| Item | Valor |
|---|---|
| Tipo | App nativo móvel |
| Stack | Swift 6.4.3 (language mode 6, concorrência estrita), SwiftUI, Swift Concurrency, Observation, URLSession; pacotes SwiftPM locais; projeto Xcode gerado por XcodeGen (`.xcodeproj` não versionado); testes com Swift Testing; iOS/iPadOS mínimo 26; distribuído pela App Store. Versões exatas: [`09-modulos-e-camadas` §7](../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#7-versões-de-toolchain-por-plataforma) |
| Módulos | `Packages/Core` (10 targets `MFP*`) e um pacote por domínio em `Packages/Features/<Nome>` (target `MFPFeature<Nome>`), camadas hexagonais: [`09-modulos-e-camadas`](../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md), ADR-0031 |
| Dono | A definir |
| Status | rascunho — fundação de código criada (iteração 06): fluxo completo em `MFPFeatureFamily` (porta, caso de uso, adaptador HTTP e fake, model `@Observable`, tela); demais features com estrutura e tela placeholder; autenticação (PKCE/Keychain), SwiftData, fontes e ícones ainda não implementados |

## Requisitos de origem

- RF: `01-requisitos-funcionais/` (todos os módulos ativos); mapa módulo → RF em [`09-modulos-e-camadas`](../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#5-mapeamento-módulo--rf--serviço--rota)
- RNF específicos do componente: compatibilidade (iOS 26), usabilidade-e-acessibilidade (dark mode, iPad), segurança, manutenibilidade (RNF-IOS-MANUT-001/002), `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`

## Arquitetura, RNF e código

- RNF: [`02-requisitos-nao-funcionais/02-por-componente/app-ios`](../../02-requisitos-nao-funcionais/02-por-componente/app-ios/README.md) (e os compartilhados em `02-requisitos-nao-funcionais/01-sistema`)
- Arquitetura: [`03-arquitetura/02-por-componente/app-ios`](../../03-arquitetura/02-por-componente/app-ios/README.md)
- Código: [`codigo/apps/app-ios`](../../codigo/apps/app-ios/README.md) (esta pasta só tem documentação)

## Como rodar

A partir de `codigo/apps/app-ios`, com Xcode 26+ e o binário do XcodeGen 2.49+:

```bash
scripts/verify.sh                                   # regras de módulos/camadas + swift build/test de Core e das 9 features
XCODEGEN=/caminho/xcodegen scripts/generate-project.sh   # gera MyFamilyPal.xcodeproj (não versionado)
xcodebuild -project MyFamilyPal.xcodeproj -scheme MyFamilyPal-Dev \
  -destination 'generic/platform=iOS Simulator' CODE_SIGNING_ALLOWED=NO build
```

Passo a passo e troubleshooting no [runbook](docs/runbook/README.md).

## URLs por ambiente

| Ambiente | Acesso |
|---|---|
| prod | App Store (sem URL web). Consome `https://my-family-pal.com/api` e `/agent` |
| dev | TestFlight. Consome `https://dev.my-family-pal.com/api` e `/agent` |

Novos ambientes (`test.`, `performance-test.`) seguem o mesmo padrão; ambiente é parâmetro (ver `03-arquitetura/01-sistema/07-infraestrutura`).

## Notas

Invariante: Swift nativo (`AGENTS.md`, seção 1). Links de convite abrem o app por Universal Links (arquivos em `/.well-known/` servidos pela `landing-page`). Os manifests declaram `swift-tools-version: 6.2` porque o Xcode local é 26.0.1 (ADR-0031, item 5).

## Documentação local

- [`docs/decisoes`](docs/decisoes/README.md): decisões locais de implementação
- [`docs/runbook`](docs/runbook/README.md): operação e desenvolvimento local

## Perguntas em aberto

Ver a seção "Perguntas em aberto" de [`03-arquitetura/02-por-componente/app-ios`](../../03-arquitetura/02-por-componente/app-ios/README.md) e do [RNF do componente](../../02-requisitos-nao-funcionais/02-por-componente/app-ios/README.md).
