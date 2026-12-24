---
name: iniciar-trabalho
description: Prepara o lugar de trabalho de uma thread no My Family Pal - confere se o trabalho está no lugar certo (nuvem do Claude para requisitos, serviços, apps React e code review; Mac para Android e iOS, DEC-792); no Mac, confere o clone principal da máquina (/Users/jessicatitschkoski/projects/my-family-pal no MacBook Air ou /Users/gcastro/projects/my-family-pal no MacBook Pro), cria ou reusa a worktree da thread em .claude/worktrees/<nome> na branch certa, confere a toolchain da área (python3.14, Node/pnpm, JDK e Android SDK, Xcode e XcodeGen, Maestro, Playwright em ~/projects/.mfp-tools) e lista worktrees para limpar. Use no começo de qualquer trabalho que mexe no repositório, quando a sessão abrir fora do clone principal, ou quando pedirem para organizar worktrees.
---

# Iniciar trabalho (nuvem, ou worktree no clone principal do Mac)

Regra no `AGENTS.md` (seção 7, regra 14) e decisão `DEC-792` em [`decisoes-de-implementacao.md`](../../../08-governanca/atas-e-decisoes/decisoes-de-implementacao.md). Origem: atrito A8 da [análise de 2026-12-11](../../../08-governanca/atas-e-decisoes/2026-12-11-analise-vai-e-volta-modulos-01-e-06.md).

## Passos

1. **Onde estou:** `sh 07-devops/ci-cd/_ferramentas/verificar_ambiente.sh <área>...` (`android`, `ios`, `web`, `servicos`, `docs`). Requisito, serviço, app React e code review rodam na nuvem; Android e iOS, no Mac (`DEC-792`). Lugar errado para o trabalho: avise o coordenador antes de começar.
   **Na nuvem**, use o clone da sessão na branch da thread, pule os passos 2 e 5 e dê push antes de encerrar cada etapa: o contêiner é descartado.
2. **No Mac, fora do clone principal** (por exemplo, numa worktree do repositório solto em `~`, common dir `/Users/jessicatitschkoski/.git`): crie a worktree no clone principal da máquina e trabalhe nela pelo shell. `<clone>` é `/Users/gcastro/projects/my-family-pal` no MacBook Pro ou `/Users/jessicatitschkoski/projects/my-family-pal` no MacBook Air (`DEC-792`); o `verificar_ambiente.sh` mostra qual.
   ```sh
   git -C <clone> fetch origin <base> <branch>
   git -C <clone> worktree add .claude/worktrees/<nome> -b <branch> origin/<base>   # branch nova
   git -C <clone> worktree add .claude/worktrees/<nome> <branch>                    # branch que já existe
   ```
   `<nome>` curto e do tema (`android-01`, `revisao-landing`). Se já existe uma worktree com a branch, reuse-a (`git worktree list`). Nunca crie um clone novo. Se as ferramentas de arquivo da sessão recusarem o caminho, edite pelo shell e diga isso no resumo.
3. **Toolchain:** corrija o que o script marcou como `ERROR` antes de começar (o `WARN` pode esperar). Playwright e outras ferramentas de apoio ficam em `~/projects/.mfp-tools`, nunca no repositório nem globais. Na nuvem não há `python3.14`: rode os comandos das skills com `python3` (3.13 ou mais novo).
4. **Antes de implementar:** gere os índices, que ficam fora do git (`DEC-1360`): `python3 -I 07-devops/ci-cd/_ferramentas/gerar_indices.py`. O hook de sessão já faz isso ao abrir, mas não numa worktree criada depois. Leia `09-memoria-multi-sessao/RESUMO.md`, os 3 logs mais recentes e o [registro de decisões](../../../08-governanca/atas-e-decisoes/decisoes-de-implementacao.md).
5. **Limpeza** (`DEC-780`, seção 6, regra 7 do [ways of working](../../../08-governanca/ways-of-working.md)): quando o trabalho da thread acaba, remova a própria worktree se ela não tem mudança sem commit nem commit fora do remoto (`git worktree remove`). A limpeza das worktrees de outras threads só roda com o ok do responsável e remove só as que cumprem as quatro condições de lá, arquivando antes os `_local/` ignorados em `my-family-pal-arquivo/worktrees-<data>/` e rodando `git worktree prune` no fim.

## Regras

- Arquivo que o responsável vai abrir é publicado como artefato (`DEC-792`). No Mac, a alternativa é informar o caminho, sempre absoluto, a partir de `<clone>/.claude/worktrees/<nome>/`.
- Servidor local (`python3 -I -m http.server`) sobe a partir da raiz da worktree e não pede ok (regra 15). Informe a porta e o PID.
