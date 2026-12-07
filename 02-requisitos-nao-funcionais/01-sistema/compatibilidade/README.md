---
id: RNF-COMPAT
status: proposto
deriva_de: [00-visao, 02-requisitos-nao-funcionais/README, ADR-0031, ADR-0032, ADR-0033, ADR-0034]
afeta: [app-android, app-ios, web-app, web-admin-app, landing-page, api-agente, servicos-cqrs]
atualizado: 2026-12-07
---
# compatibilidade

## Descrição

Em quais plataformas, versões e dispositivos o My Family Pal precisa funcionar. Os apps são nativos (Kotlin 2.5/Jetpack Compose e Swift 6.4.3/SwiftUI); web e backoffice são React 19.3.1; serviços e `api-agente` rodam em Node.js 26 (versões de toolchain em [`09-modulos-e-camadas`](../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md#7-versões-de-toolchain-por-plataforma)). Metas de versão são decisões do responsável (iteração 4); a cobertura de dispositivos é proposta. **Regra de verificação mobile (iteração 07, ressalva do responsável):** o que depende de emulador, simulador ou Mac é verificado **localmente**, com evidência (logs, screenshots, vídeos/relatórios) anexada ao PR; a CI roda só o que não depende deles ([ADR-0036](../../../03-arquitetura/01-sistema/02-decisoes-adr/0036-workflows-github-templates-de-pr-e-testes-locais.md)).

## Matriz de plataformas

| Componente | Plataforma | Mínimo | Observação |
|---|---|---|---|
| app-android | Android | `minSdk 30` (Android 11) | Celulares, tablets e foldables |
| app-ios | iOS / iPadOS | 26 | iPhone e iPad |
| web-app (`my-family-pal.com/app`) | Navegadores evergreen | Duas últimas versões estáveis de Chrome, Edge, Firefox, Safari | Desktop e mobile |
| web-admin-app (`admin.my-family-pal.com`) | Navegadores evergreen desktop | Idem | Mobile não é alvo |
| landing-page | Navegadores evergreen | Idem, com degradação graciosa sem JS (conteúdo pré-renderizado) | |

## Requisitos

| ID | Requisito | Métrica | Meta (proposta) | Verificação | Componentes | Status |
|---|---|---|---|---|---|---|
| RNF-COMPAT-001 | O app Android deve instalar e executar em Android 11 (API 30) ou superior | `minSdk` no build; suíte de testes em API 30 e na mais recente | `minSdk = 30`; 100% dos testes de fumaça passam em API 30 e na API estável atual | Local com emulador (API 30 e atual), evidência no PR ([ADR-0036](../../../03-arquitetura/01-sistema/02-decisoes-adr/0036-workflows-github-templates-de-pr-e-testes-locais.md), [ADR-0035](../../../03-arquitetura/01-sistema/02-decisoes-adr/0035-ambiente-local-completo.md)); na CI só lint, testes JVM e build, sem emulador | app-android | proposto |
| RNF-COMPAT-002 | O app iOS deve exigir iOS 26 ou superior | Deployment target | `26.0`; fumaça no iOS 26 e no mais recente | Local com simulador no Mac do desenvolvedor, evidência no PR ([ADR-0036](../../../03-arquitetura/01-sistema/02-decisoes-adr/0036-workflows-github-templates-de-pr-e-testes-locais.md), [ADR-0035](../../../03-arquitetura/01-sistema/02-decisoes-adr/0035-ambiente-local-completo.md)); fora da CI | app-ios | proposto |
| RNF-COMPAT-003 | Os frontends web devem funcionar nos navegadores evergreen | Versões suportadas | N e N-1 de Chrome, Edge, Firefox, Safari; `browserslist` versionado | Testes E2E em Chromium, Firefox e WebKit no CI | web-app, web-admin-app, landing-page | proposto |
| RNF-COMPAT-004 | Interface deve se adaptar a celular, tablet e dobrável sem perda de função | Janelas testadas | Compact/Medium/Expanded (Android window size classes); iPad com Split View e Stage Manager; dobrável nos estados aberto/fechado/meia-abertura | Local: testes de screenshot por classe de tamanho e revisão em emulador/simulador/dispositivo, evidência no PR ([ADR-0036](../../../03-arquitetura/01-sistema/02-decisoes-adr/0036-workflows-github-templates-de-pr-e-testes-locais.md), [ADR-0035](../../../03-arquitetura/01-sistema/02-decisoes-adr/0035-ambiente-local-completo.md)) | app-android, app-ios | proposto |
| RNF-COMPAT-005 | Contratos de API devem ser retrocompatíveis para versões de app ainda em uso | Versões de app suportadas simultaneamente | Backend aceita as 2 últimas versões principais dos apps; mudança quebrada exige nova versão do contrato | Testes de contrato (consumer-driven) no CI | servicos-cqrs, api-agente, apps | proposto |
| RNF-COMPAT-006 | Usuários em versão não suportada devem receber orientação de atualização | Comportamento | Bloqueio gracioso com link para loja quando a versão estiver abaixo do mínimo configurável (feature toggle/remote config) | Teste manual por release | app-android, app-ios | proposto |
| RNF-COMPAT-007 | O runtime de produção deve ter a mesma versão principal do toolchain de desenvolvimento e CI | Versão do runtime × `.nvmrc`/`.swift-version` | Serviços e `api-agente`: Node 26 em produção (`nodejs26.x` ou imagem de container com 26.14.0) e 26.14.0 no CI; iOS: CI compila com Swift 6.4.3 e os manifests aceitam no mínimo 6.2 (`swift-tools-version`); Android: Kotlin/AGP/Gradle do version catalog e wrapper | Verificação de versão no início de cada job de CI; teste de fumaça em `dev` registra a versão do runtime | servicos-cqrs, api-agente, app-ios, app-android | proposto |
| RNF-COMPAT-008 | Shell e remotes do `web-app` implantados em momentos diferentes devem continuar funcionando juntos | Combinações shell × remote suportadas | Shell aceita a versão atual e a anterior do contrato de entrada dos remotes (na fundação: `FeatureModule` só com mudanças aditivas; quebra publica um novo exposto, ex. `./ModuleV2`, em paralelo — ADR-0032); bibliotecas singleton (`react`, `react-dom`, `react-router`, `@tanstack/react-query`, `@mfp/*`) na mesma versão em shell e remotes | Teste de contrato de cada remote no CI (contra o shell atual) e fumaça em `dev` após deploy de um remote isolado | web-app | proposto |
