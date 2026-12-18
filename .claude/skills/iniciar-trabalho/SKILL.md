---
name: iniciar-trabalho
description: Prepara o lugar de trabalho de uma thread no My Family Pal - confere que a sessão está num dos Macs do responsável e no clone principal dessa máquina (/Users/gcastro/projects/my-family-pal no MacBook Pro, o padrão, ou /Users/jessicatitschkoski/projects/my-family-pal no MacBook Air), cria ou reusa a worktree da thread em .claude/worktrees/<nome> na branch certa, confere a toolchain da área (python3.14, Node/pnpm, JDK e Android SDK, Xcode e XcodeGen, Maestro, Playwright em ~/projects/.mfp-tools) e lista worktrees para limpar. Use no começo de qualquer trabalho que mexe no repositório, quando a sessão abrir fora do clone principal, ou quando pedirem para organizar worktrees.
---

# Iniciar trabalho (worktree no clone principal)

Regra no `AGENTS.md` (seção 7, regra 14) e decisão `DEC-009` em [`decisoes-de-implementacao.md`](../../../08-governanca/atas-e-decisoes/decisoes-de-implementacao.md). Origem: atrito A8 da [análise de 2026-12-11](../../../08-governanca/atas-e-decisoes/2026-12-11-analise-vai-e-volta-modulos-01-e-06.md).

## Passos

1. **Onde estou:** `sh 07-devops/ci-cd/_ferramentas/verificar_ambiente.sh <área>...` (`android`, `ios`, `web`, `servicos`, `docs`). Se a sessão não está no Mac, diga ao responsável e só siga na nuvem com documento, requisito ou serviço; código de app só onde compila.
2. **Fora do clone principal** (por exemplo, numa worktree do repositório solto em `~`, common dir `/Users/jessicatitschkoski/.git`): crie a worktree no clone principal da máquina e trabalhe nela pelo shell. `<clone>` é `/Users/gcastro/projects/my-family-pal` no MacBook Pro (padrão) ou `/Users/jessicatitschkoski/projects/my-family-pal` no MacBook Air (`DEC-790`); o `verificar_ambiente.sh` mostra qual.
   ```sh
   git -C <clone> fetch origin <base> <branch>
   git -C <clone> worktree add .claude/worktrees/<nome> -b <branch> origin/<base>   # branch nova
   git -C <clone> worktree add .claude/worktrees/<nome> <branch>                    # branch que já existe
   ```
   `<nome>` curto e do tema (`android-01`, `revisao-landing`). Se já existe uma worktree com a branch, reuse-a (`git worktree list`). Nunca crie um clone novo. Se as ferramentas de arquivo da sessão recusarem o caminho, edite pelo shell e diga isso no resumo.
3. **Toolchain:** corrija o que o script marcou como `ERROR` antes de começar (o `WARN` pode esperar). Playwright e outras ferramentas de apoio ficam em `~/projects/.mfp-tools`, nunca no repositório nem globais.
4. **Antes de implementar:** leia `09-memoria-multi-sessao/RESUMO.md`, os 3 logs mais recentes e o [registro de decisões](../../../08-governanca/atas-e-decisoes/decisoes-de-implementacao.md).
5. **Limpeza** (`DEC-780`, seção 6, regra 7 do [ways of working](../../../08-governanca/ways-of-working.md)): quando o trabalho da thread acaba, remova a própria worktree se ela não tem mudança sem commit nem commit fora do remoto (`git worktree remove`). A limpeza das worktrees de outras threads só roda com o ok do responsável e remove só as que cumprem as quatro condições de lá, arquivando antes os `_local/` ignorados em `my-family-pal-arquivo/worktrees-<data>/` e rodando `git worktree prune` no fim.

## Regras

- Caminho que o responsável vai abrir é sempre absoluto, a partir de `<clone>/.claude/worktrees/<nome>/`.
- Servidor local (`python3 -I -m http.server`) sobe a partir da raiz da worktree e não pede ok (regra 15). Informe a porta e o PID.
