---
id: COMP-APP-IOS-DOCS-RUNBOOK
status: rascunho
deriva_de: [04-componentes/app-ios, 03-arquitetura/02-por-componente/app-ios]
afeta: [app-ios]
atualizado: 2026-12-07
---

# runbook — app-ios

Runbook de desenvolvimento (deploy, rollback e alarmes serão preenchidos com o pipeline de distribuição; modelo em `04-componentes/_template-componente/docs/runbook/README.md`).

## Preparar a máquina

1. Xcode 26+ (local atual: 26.0.1, Swift 6.2; o projeto fixa Swift 6.4.3 em `codigo/apps/app-ios/.swift-version`).
2. XcodeGen 2.49+: baixar o binário de [GitHub Releases](https://github.com/yonaskolb/XcodeGen/releases) (sem Homebrew) e apontar `XCODEGEN=/caminho/xcodegen`.

## Rodar e testar

```bash
cd codigo/apps/app-ios
scripts/verify.sh                       # regras de arquitetura + build/test de todos os pacotes
XCODEGEN=... scripts/generate-project.sh
open MyFamilyPal.xcodeproj              # esquemas MyFamilyPal-Mock (em memória), -Dev (login real) e -Prod (ADR-0051)
```

## Ambiente local e evidências de teste

- **Testes com simulador rodam só localmente** (ADR-0036): use o MCP do Xcode (`claude mcp add --transport stdio xcode -- xcrun mcpbridge`) e anexe logs, screenshots ou vídeo ao PR. A CI não usa Mac.
- Para apontar o app para um ambiente local completo, siga [`codigo/ambiente-local`](../../../../codigo/ambiente-local/README.md) (ADR-0035); o simulador alcança o host por `localhost`.

## Troubleshooting

| Sintoma | Causa provável | Ação |
|---|---|---|
| `xcodeproj does not exist` | Projeto não gerado (não é versionado) | Rodar `scripts/generate-project.sh` |
| `verify.sh` falha em "regras de arquitetura" | Feature dependendo de outra feature, ou `import` proibido em Domain/Application | Ver mensagem; corrigir o manifest/import (ADR-0031) |
| Erro de assinatura no simulador | Falta `CODE_SIGNING_ALLOWED=NO` | Passar a flag no `xcodebuild` |
| Universal Link `/invite/*` não abre o app | AASA ausente ou Associated Domains sem assinatura | Validar o `apple-app-site-association` da landing (ADR-0023) e rodar em dispositivo assinado |
| Fontes não aparecem | DM Sans/Fraunces ainda não empacotadas | Pendência conhecida; o app usa a fonte do sistema |
