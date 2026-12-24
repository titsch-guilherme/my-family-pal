---
id: MEM-LOG-2026-12-13-50
iteracao: 50
status: ativo
data: 2026-12-13
executado_por: agente (Claude Code, Mac do responsável, worktree funny-roentgen-aba4dc, branch claude/project-thread-94kq2f)
pedido: thread "App iOS no Mac" ([prompt](../../98-prompt/2026-12-13-010-app-ios-no-mac.md))
atualizado: 2026-12-13
resumo: "App iOS de dev no Mac com Apple ID gratuito"
---

# Iteração 50 — App iOS de dev no Mac com Apple ID gratuito

## O que foi feito

| Área | Mudança |
|---|---|
| Projeto iOS | `project.personal-team.yml` (assinatura automática pelo Personal Team, sem Associated Domains), incluído pelo `project.yml` só quando `generate-project.sh` recebe `MFP_DEVELOPMENT_TEAM` |
| Script | `scripts/run-on-mac.sh`: acha o time no Xcode, gera o Firebase de dev se faltar, compila `MyFamilyPal-Dev` para "Designed for iPad", monta o invólucro (`Wrapper/` + `WrappedBundle`), instala em `~/Applications` e abre |
| Runbook | `07-devops/ci-cd/app-ios-no-mac-com-apple-id-gratuito.md` |
| Decisão | DEC-200 |

## Verificado

- Simulador: `MyFamilyPal-Dev` compilado com o GoogleService-Info.plist de dev empacotado, instalado e aberto na tela de login.
- Mac: build assinado pelo time FND464Z4N9 (Personal Team), perfil com o UDID do Mac, válido até 2026-12-20; o app abre e fica rodando. O login com Google no Mac fica para o Guilherme conferir (precisa da conta dele).
- Sem `MFP_DEVELOPMENT_TEAM` o projeto gerado é o mesmo de antes (entitlements com Associated Domains, sem time).
