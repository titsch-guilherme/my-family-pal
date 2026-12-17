<!-- id: GH-PR-TEMPLATE-APP-IOS · status: proposto · deriva_de: ADR-0036, ADR-0031, ADR-0022, ADR-0028, RNF-MANUT-014 · atualizado: 2026-12-07 -->

# app-ios

## Resumo

<!-- O que muda no app iOS/iPadOS e por quê. Pacotes tocados (`Packages/Core`, `Packages/Features/<Nome>`, `MyFamilyPal/App`, `project.yml`). -->

## Origem

- RF:
- RNF (sistema e `02-por-componente/app-ios`):
- ADR:
- Tela/fluxo aprovado (`05-design/telas/3-aprovado/...` ou `05-design/fluxos/3-aprovado/...`):

## Definition of Done

**Build e arquitetura (locais, no Mac — a CI só roda o que não depende de Mac)**
- [ ] `scripts/verify.sh` verde (regras de dependência + `swift build`/`swift test` de todos os pacotes)
- [ ] `scripts/generate-project.sh` + `xcodebuild` dos esquemas `MyFamilyPal-Mock`, `MyFamilyPal-Dev` e `MyFamilyPal-Prod` para simulador; `scripts/verify.sh` sem fake fora de `*Fakes` (ADR-0051)
- [ ] `ci-app-ios` verde (regras e lint na CI Linux)
- [ ] Domínio novo segue a receita de `09-modulos-e-camadas` §6 (manifest de feature só aponta para `../../Core`; `Domain`/`Application` sem SwiftUI, UIKit, SwiftData, URLSession)
- [ ] Mudança de projeto feita no `project.yml` (o `.xcodeproj` é gerado e não versionado); versão nova registrada em `09-modulos-e-camadas` §7

**Testes com simulador (locais, fora da CI)**
- [ ] Swift Testing e XCUITest no **simulador iOS 26** e no iOS mais recente, iPhone e iPad (RNF-COMPAT-002), pelo **MCP do Xcode** (`claude mcp add --transport stdio xcode -- xcrun mcpbridge`, Xcode 26.3+) ou por `xcodebuild test`
- [ ] Contra o ambiente local (`pnpm local:up`, ADR-0035) ou `dev`, conforme indicado em "Como testar"
- [ ] Universal Links do convite verificados em `dev` quando a mudança toca convites (RNF-IOS-COMPAT-002) — ou N/A

**UI (marque N/A se não há UI)**
- [ ] Acessibilidade: VoiceOver nas telas alteradas, alvos >= 44 pt, Accessibility Audit/Inspector sem falhas, Reduzir Movimento (RNF-USAB-001/004/006/008, RNF-IOS-USAB-003)
- [ ] Dynamic Type até AX5 sem truncar ações críticas (RNF-IOS-USAB-002)
- [ ] Dark mode com a paleta da marca (RNF-USAB-003, ADR-0027)
- [ ] iPad: Split View, Slide Over e janelas redimensionáveis (RNF-USAB-007, RNF-IOS-USAB-001, ADR-0028)
- [ ] Textos em String Catalog en-US e pt-BR, sem texto fixo; datas, números e unidades pelo locale e pela preferência de unidade (RNF-I18N-001/003/008)
- [ ] Componentes de `MFPDesignSystem` e tokens de `05-design`

**Rastreabilidade, documentação e segurança**
- [ ] Registro de validação de cada RF/RNF coberto em `06-qualidade/validacoes/` (critério → teste → execução com SHA → este PR/run), índice e matriz regerados com `validacao.py indice <modulo> --matriz`, `validacao.py verificar` sem erro — ou N/A
- [ ] Mudou história, cenário, regra, contrato, tela, componente ou fluxo de RF já validado? Saída de `validacao.py impacto` colada abaixo e critérios afetados revalidados (`validacao.py revalidar`) — ou N/A
- [ ] Capacidade nova ou alterada tem "uso via assistente" preenchido — ou N/A
- [ ] Documentação afetada atualizada (`04-componentes/app-ios`, `03-arquitetura/02-por-componente/app-ios`), com front matter e `atualizado`
- [ ] Nenhum segredo (certificados, perfis, chave do App Store Connect, `GoogleService-Info.plist` de prod) nem dado real em código, logs ou capturas
- [ ] Diffs feitos pelo MCP do Xcode revisados (ele pode alterar arquivos e configurações)

**Release de loja (só em PR de release; senão N/A)**
- [ ] Archive `Prod` assinado localmente; dSYM enviado ao Crashlytics
- [ ] Enviado ao TestFlight; versão e build informados abaixo

## Evidências (obrigatória): relatório da auditoria de desenvolvimento

<!-- Portão de código (G0, ADR-0044 e ADR-0081): rode o gate uma vez, antes de abrir o PR. O relatório consolidado substitui capturas, vídeos e
     relatórios de teste avulsos. Só dados sintéticos; nada de token ou e-mail real. -->

```bash
python3 -I 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/auditoria_dev.py testes <modulo> --executar
node 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/comparar-design.cjs <modulo>
python3 -I 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/auditoria_dev.py gate --base origin/main --capacidades <capacidades> --publicar <pasta>
```

| Campo | Valor |
|---|---|
| Módulo(s) | ex.: `01-identidade-e-familia` |
| Capacidades | ex.: `03/execucao-de-treino`; `compartilhado` para design system e base comum |
| SHA testado | |
| Resultado do `gate` | PASSOU / BLOQUEADO (cole os bloqueios e avisos) |
| Relatório | link do relatório publicado, ou a pasta `--publicar` compactada |
| Simuladores (modelo, iOS) e Xcode | ex.: iPhone 17 iOS 26.0; Xcode 26.x |

- [ ] Release: versão/build e confirmação do TestFlight (sem dados da conta)

## Como testar

<!-- Comandos, persona do seed (ex.: admin-a1) e passos no app. -->
