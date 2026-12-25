---
id: MEM-LOG-2026-12-11-31
iteracao: 31
status: ativo
data: 2026-12-11
executado_por: agente (Claude Code)
pedido: 98-prompt/2026-12-11-003-revisao-critica-ep-22.md
atualizado: 2026-12-11
resumo: "Revisão crítica do EP-22 e travas na auditoria: prova de origem das capturas web, cobertura por cenário e `gate --fechamento`, `pre-voo`, `ligar` e `specs`, telas por plataforma e adiamentos com `DEC`, decisões nas specs, aviso no início da sessão, regras 18 e 19 do `AGENTS.md` (BKL-018 a BKL-028, `DEC-021`)"
---

# Iteração 31 — Revisão crítica do EP-22 e travas na auditoria de desenvolvimento

## Pedido

Revisar a solução do EP-22 (PRs 33 e 34) à luz da rodada final do módulo 01 (PR 26), dizer o que mais pode ser feito e quais os últimos ajustes para fechar a auditoria do módulo 01. Depois: "aceito todas as recomendações e sugestões de decisões, faça a implementação". Ver o [prompt](../../98-prompt/2026-12-11-003-revisao-critica-ep-22.md).

## O que foi feito

| Pasta | Mudança |
|---|---|
| `08-governanca/atas-e-decisoes` | [Revisão crítica do EP-22](../../08-governanca/atas-e-decisoes/2026-12-11-revisao-critica-ep-22-e-fechamento-modulo-01.md): o que funciona, lacunas L1 a L7, recomendações R1 a R10; `DEC-021` no registro de decisões |
| `06-qualidade/auditorias-de-desenvolvimento/_ferramentas/capturar-web.cjs` | R1: prova de origem. Acha o processo de cada porta local que vai abrir e recusa se ele não roda a partir da worktree atual; `--conferir-servidor`, `--servidor-externo` |
| `.../_ferramentas/auditoria_dev.py` | R2: cada cenário precisa de linha no registro em cada componente do RF; o gate bloqueia cenário sem teste ligado e imprime sempre `X de Y RFs completos`; `gate --fechamento` cobra o módulo inteiro. R3: comando `pre-voo`. R4: comandos `ligar` e `specs`. R8: `telas_por_plataforma` e `adiamentos` na `config.json`, válidos só com `DEC`; veredito `adiado (DEC-NNN)` |
| `11-especificacoes/_ferramentas/especificacao.py` | R9: a seção "Interface" da spec lista as `DEC` que citam uma tela do RF ou a plataforma da spec. As specs não foram regeradas neste PR |
| `.claude/settings.json`, `07-devops/ci-cd/_ferramentas/verificar_ambiente.sh` | R6: hook `SessionStart` roda `verificar_ambiente.sh --sessao`, que avisa quando a sessão abre no Mac fora do clone principal |
| `.github/workflows/ci-docs.yml` (PR próprio, depois do PR 37) | R7: primeiro workflow do repositório: marcadores de conflito, catálogo de textos, specs e registros de validação em todo PR. O primeiro push foi recusado porque a credencial do `gh` não tinha o escopo `workflow`; o responsável liberou o escopo e o workflow entrou num PR separado para a integração do módulo 01 |
| `06-qualidade/validacoes/06-landing-page` | Um registro tinha "(este commit)" no lugar do SHA e fazia o `validacao.py verificar` falhar no repositório inteiro; corrigido |
| `AGENTS.md` | R5 e R3: regras 18 (integração curta) e 19 (decidir antes, provar a origem); três linhas na checklist |
| `.claude/skills`, `06-qualidade/auditorias-de-desenvolvimento/README.md` | R10: `/implementar-rf`, `/auditar-desenvolvimento`, `/sincronizar-prototipo` e o README citam pré-voo, prova de origem, `ligar`, `specs` e `--fechamento` |
| `08-governanca/backlog` | BKL-018 a BKL-028 no EP-22 |

## Decisões

| Decisão | Quem decidiu | Onde está registrada |
|---|---|---|
| Aceitas as dez recomendações e as três sugestões de decisão do módulo 01 | Responsável | `DEC-021`; `DEC-019`, `DEC-020` e rodada r09 (thread do módulo 01) |
| As três decisões do módulo 01 ficam com a thread do módulo 01, a única que escreve no PR 26; esta thread fica com as ferramentas | Coordenador do projeto | Este log |
| Entregar num PR contra a branch do PR 26, não direto nela nem na `main`: as ferramentas alteradas só existem naquela branch | Agente ("integre como achar melhor") | PR; este log |
| `adiado` é veredito próprio: não conta como completo nem como parcial | Responsável (texto do `DEC-020`) | `auditoria_dev.py`; README da auditoria |
| Não regerar as specs nem os relatórios do módulo 01 neste PR: são da thread do módulo 01 | Agente | PR |
| Não empurrar o workflow pela chave SSH depois de o GitHub recusar o push pela credencial do `gh` (sem o escopo `workflow`): trocar de credencial é decisão do responsável | Agente | BKL-024 |
| Não apagar o repositório solto em `/Users/jessicatitschkoski`: é destrutivo, fica como pergunta ao responsável | Agente | BKL-023 |

## Verificação

- Com `_local` da worktree `android-01` (só leitura): antes das decisões, `gate 01 --fechamento` bloqueava com 10 linhas da landing sem registro (CONVITE-004, 009 e 011) e as telas ConviteWeb e InicioDependente; `ligar 01` propunha 4 das 10 linhas a partir dos testes executados. Depois do merge com `DEC-019`, `DEC-020` e as linhas da landing: **42 de 44 completos, 1 adiado (DEC-020)** e um bloqueio só, a reaprovação do RF-IDF-CONVITE-011 (rodada r09). Com a r09 registrada pela thread do módulo 01 (`0dc06c23`): **43 de 44 completos, 1 adiado, `gate 01 --fechamento` passou**.
- `pre-voo 01` no estado anterior às decisões listou exatamente as três divergências que a rodada final achou uma por vez (ConviteWeb em Android e iOS, InicioDependente, RF-IDF-CONVITE-011 × ConviteWeb).
- Entrada de `adiamentos` com `DEC-999` (inexistente): o gate bloqueia.
- `capturar-web.cjs 01 --conferir-servidor sim` recusou de verdade: a porta 3000 do Mac estava servida por outro clone (`projects/myfamilypal/.claude/worktrees/stoic-aryabhata-51aca2`). Servidor de teste subido da worktree: aceito. Porta vazia: erro claro.
- `verificar_ambiente.sh --sessao`: silencioso na worktree do clone principal; avisa no repositório solto.
- `especificacao.py verificar`, `validacao.py verificar`, `catalogo_de_textos.py verificar` e `verificar_merge.py todos --base origin/claude/project-thread-mt46xf`: sem erro.
- Os arquivos da worktree foram editados pelo shell: as ferramentas de arquivo da sessão recusam caminhos do clone principal quando a sessão abre no repositório solto (o caso que a R6 avisa).

## Próximos passos sugeridos

- Responsável: decidir se o repositório solto em `/Users/jessicatitschkoski` e o clone `projects/myfamilypal` são aposentados.
- Thread do módulo 01: acrescentar RF-IDF-CONVITE-011 à linha "Requisitos" do README da ConviteWeb (achado do pré-voo); recapturar o web só com o servidor da própria worktree.
- Depois do PR 26: levar a integração do módulo 01 à `main` (regra 18), `especificacao.py gerar` para as specs ganharem o bloco de decisões, tornar `ci-docs / resultado` obrigatório na proteção da `main`, BKL-028 (origem das capturas dos apps), BKL-012 e BKL-016.
