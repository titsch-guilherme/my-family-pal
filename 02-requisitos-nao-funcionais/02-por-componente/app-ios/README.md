---
id: RNF-IOS
status: proposto
deriva_de: [02-requisitos-nao-funcionais/README, 02-requisitos-nao-funcionais/01-sistema/README]
afeta: [app-ios]
atualizado: 2026-12-07
---
# app-ios

App nativo Swift + SwiftUI. Herda os RNF de [`../../01-sistema/`](../../01-sistema/README.md). Dados de saúde/menores: [privacidade-e-conformidade](../../01-sistema/privacidade-e-conformidade/README.md).

| ID | Requisito | Métrica | Meta (proposta) | Verificação | restringe | Status |
|---|---|---|---|---|---|---|
| RNF-IOS-COMPAT-001 | Deployment target iOS 26 | Build | `26.0`; compilar com o Xcode/SDK vigente | CI | RNF-COMPAT-002 | proposto |
| RNF-IOS-USAB-001 | iPad e multitarefa | Layouts | Suporte a iPhone e iPad; Split View, Slide Over e Stage Manager/janelas redimensionáveis; layouts adaptativos (NavigationSplitView) | Testes de UI por tamanho; teste manual | RNF-USAB-007 | proposto |
| RNF-IOS-USAB-002 | Dynamic Type completo | Categorias | Suporte até AX5 sem truncar ações críticas; fontes de texto nativas escaláveis | Teste com maiores tamanhos | RNF-USAB-005 | proposto |
| RNF-IOS-USAB-003 | VoiceOver, alvos >= 44 pt, dark mode, Reduzir Movimento, Aumentar Contraste | Auditoria | Sem falhas no Accessibility Inspector nas jornadas principais | Inspector + manual | RNF-USAB-004/006/008 | proposto |
| RNF-IOS-OBS-001 | Coleta de crashes e desempenho sem PII (ferramenta proposta no ADR-0012: Firebase Crashlytics e Performance Monitoring, como no Android) | Crash-free | >= 99,5% de usuários sem crash | Painel | RNF-OBS-006 | proposto |
| RNF-IOS-DESEMP-001 | Cold start | Tempo até interativo | <= 2,0 s p90 em dispositivo de referência | XCTest metrics | RNF-DESEMP-005 | proposto |
| RNF-IOS-DESEMP-002 | Tamanho do app | Download | <= 40 MB no lançamento | App Store Connect (thinning) | | proposto |
| RNF-IOS-SEG-001 | Tokens em Keychain; sem segredos no binário; App Attest (avaliar) | Revisão | 0 segredos no binário | Revisão | RNF-SEG-009 | proposto |
| RNF-IOS-COMPAT-002 | Universal Links para convites (`my-family-pal.com/invite/{token}`) | Verificação | `apple-app-site-association` válido em `dev` e `prod` | Teste automatizado | RNF-COMPAT-004 | proposto |
| RNF-IOS-PRIV-001 | Privacy manifest e rótulos de privacidade corretos; permissão de saúde (HealthKit, se usado) apenas com consentimento | Conformidade | 100% das declarações alinhadas ao inventário de dados | Revisão pré-envio | RNF-PRIV-001/002 | proposto |
| RNF-IOS-MANUT-001 | Regras de módulos e camadas verificadas (manifest de feature só aponta para `../../Core`; `Core` não referencia features; `Domain`/`Application` sem `SwiftUI`, `UIKit`, `SwiftData`, `MFPNetworking`, `MFPStorage`, `MFPDesignSystem`, `URLSession`) | Violações | 0; todos os pacotes de `Packages/Features` cobertos | `scripts/verify.sh` no PR (também roda `swift build`/`swift test` de todos os pacotes) ([`09-modulos-e-camadas` §4](../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#4-como-cada-plataforma-verifica-as-regras)) | RNF-MANUT-010, RNF-MANUT-013 | proposto |
| RNF-IOS-MANUT-002 | Projeto Xcode reprodutível | Arquivos de projeto editados à mão | 0: `MyFamilyPal.xcodeproj` gerado de `project.yml` por `scripts/generate-project.sh` (XcodeGen 2.49+) e não versionado; toolchain 6.4.3 em `.swift-version` | CI gera o projeto antes do `xcodebuild` | RNF-MANUT-011, RNF-COMPAT-007 | proposto |

## Perguntas em aberto

- Confirmar a proposta do ADR-0012 (Crashlytics também no iOS, por consistência com o Android) ou preferir MetricKit/Xcode Organizer.
- HealthKit/Health Connect fazem parte do roadmap (impacta privacidade)?

## Estratégia de verificação

Cada requisito indica a verificação na tabela; resultados vão para `06-qualidade/rastreabilidade`. Ficha operacional do componente em `04-componentes/app-ios/README.md`; arquitetura em `03-arquitetura/02-por-componente/app-ios/`.
