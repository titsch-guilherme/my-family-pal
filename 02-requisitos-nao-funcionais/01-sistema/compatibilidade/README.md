---
id: RNF-COMPAT
status: proposto
deriva_de: [00-visao, 02-requisitos-nao-funcionais/README]
afeta: [app-android, app-ios, web-app, web-admin-app, landing-page, api-agente, servicos-cqrs]
atualizado: 2026-12-07
---
# compatibilidade

## Descrição

Em quais plataformas, versões e dispositivos o My Family Pal precisa funcionar. Os apps são nativos (Kotlin/Jetpack Compose e Swift/SwiftUI); web e backoffice são React. Metas de versão são decisões do responsável (iteração 4); a cobertura de dispositivos é proposta.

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
| RNF-COMPAT-001 | O app Android deve instalar e executar em Android 11 (API 30) ou superior | `minSdk` no build; suíte de testes em API 30 e na mais recente | `minSdk = 30`; 100% dos testes de fumaça passam em API 30 e na API estável atual | CI com emulador (API 30 e atual) | app-android | proposto |
| RNF-COMPAT-002 | O app iOS deve exigir iOS 26 ou superior | Deployment target | `26.0`; fumaça no iOS 26 e no mais recente | CI com simulador | app-ios | proposto |
| RNF-COMPAT-003 | Os frontends web devem funcionar nos navegadores evergreen | Versões suportadas | N e N-1 de Chrome, Edge, Firefox, Safari; `browserslist` versionado | Testes E2E em Chromium, Firefox e WebKit no CI | web-app, web-admin-app, landing-page | proposto |
| RNF-COMPAT-004 | Interface deve se adaptar a celular, tablet e dobrável sem perda de função | Janelas testadas | Compact/Medium/Expanded (Android window size classes); iPad com Split View e Stage Manager; dobrável nos estados aberto/fechado/meia-abertura | Testes de screenshot por classe de tamanho; revisão em dispositivo | app-android, app-ios | proposto |
| RNF-COMPAT-005 | Contratos de API devem ser retrocompatíveis para versões de app ainda em uso | Versões de app suportadas simultaneamente | Backend aceita as 2 últimas versões principais dos apps; mudança quebrada exige nova versão do contrato | Testes de contrato (consumer-driven) no CI | servicos-cqrs, api-agente, apps | proposto |
| RNF-COMPAT-006 | Usuários em versão não suportada devem receber orientação de atualização | Comportamento | Bloqueio gracioso com link para loja quando a versão estiver abaixo do mínimo configurável (feature toggle/remote config) | Teste manual por release | app-android, app-ios | proposto |

## Cenários de qualidade

### Cenário 1: dispositivo Android 11
- Fonte: usuário com celular de entrada em Android 11.
- Estímulo: instala e abre o app.
- Resposta: todas as funções do MVP funcionam; recursos de APIs mais novas têm fallback.
- Medida: RNF-COMPAT-001.

### Cenário 2: tablet com janela redimensionada
- Fonte: usuário de iPad usando Split View.
- Estímulo: redimensiona a janela do app.
- Resposta: layout se reorganiza sem perder estado nem corte de conteúdo.
- Medida: RNF-COMPAT-004.

## Estratégia de verificação

Matriz de testes no CI (`codigo/`), dispositivos físicos de referência para release, `browserslist` e `minSdk` verificados por lint. Resultado registrado em `06-qualidade`.

## Componentes afetados

Todos os apps e frontends; backend pelo RNF-COMPAT-005. Específicos em [`../../02-por-componente/`](../../02-por-componente/README.md).

## Perguntas em aberto

- Haverá política formal de suporte a versões antigas de app (quantas versões)?
- Suporte a Android sem Google Play Services (necessário para Crashlytics/login Google) está fora do escopo?
- Navegadores no desktop: aceitar apenas N e N-1 ou também ESR do Firefox?
