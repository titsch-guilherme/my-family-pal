---
id: MEM-LOG-2026-12-11-30
iteracao: 30
status: ativo
data: 2026-12-11
executado_por: agente (Claude Code)
pedido: 98-prompt/2026-12-11-002-analise-vai-e-volta.md
atualizado: 2026-12-11
resumo: "EP-22 na integração do módulo 01: telas a atualizar (BKL-007), dados de exemplo (BKL-009), mapa da tela por stack e medidas do protótipo nas specs (BKL-013, 014)"
---

# Iteração 30 — Itens do EP-22 na branch de integração do módulo 01

## Pedido

Testar a análise e as melhorias (iterações 28 e 29) junto com a branch de integração do módulo 01 e implementar ali os itens que dependiam das ferramentas dela, só os que não mexem em telas aprovadas. Ver o [prompt](../../98-prompt/2026-12-11-002-analise-vai-e-volta.md).

## O que foi feito

| Pasta | Mudança |
|---|---|
| (branch local `tmp/teste-ep22`) | Integração do módulo 01 + PR 33: um conflito só, no índice do `RESUMO.md`; hook, `verificar_merge.py`, `revisao_requisitos.py` e `especificacao.py` funcionando juntos |
| `10-revisoes-de-requisitos/_ferramentas` | BKL-007: `registrar` grava `rfs_hash` nas telas e fluxos aprovados; a auditoria lista "Telas a atualizar" (RF alterado depois da tela, ou aprovado numa rodada posterior). Achou `ExecucaoTreino` e `02-fazer-treino-guiado` × `RF-SAU-EXECUCAO-004` no módulo 03 |
| `01-requisitos-funcionais/_artefatos` | BKL-009: `dados-de-exemplo` (JSON, schema, README; `requisitos: []`) e `_ferramentas/dados_de_exemplo.py verificar`, que confere nomes, iniciais, tons de avatar e e-mails dos protótipos |
| `11-especificacoes/_ferramentas` | BKL-013 e 014: `mapa_de_tela.py` e `stacks.json`; o gerador acrescenta à seção "Interface" o mapa da tela por stack, as medidas próprias da tela e as capturas esperadas, e às specs do design system as medidas do protótipo. As specs geradas não foram regeradas neste PR |
| `08-governanca/backlog`, `.claude/skills/implementar-rf` | Situação dos itens; a skill cita as seções novas |

## Decisões

| Decisão | Quem decidiu | Onde está registrada |
|---|---|---|
| Fazer agora só os itens que não mudam telas aprovadas, num PR contra a integração do módulo 01 | Responsável ("sim" à proposta) | Prompt; backlog EP-22 |
| BKL-012 e BKL-016 não foram refeitos: o `so_evidencia` e a tabela `APARELHOS` já estão nos PRs 24 e 26 | Agente (não duplicar a ferramenta compartilhada) | Backlog EP-22 |
| Não regerar as specs neste PR: a geração também traz mudanças de base (telas reaprovadas na r05) que devem vir depois dos PRs 24 e 26 | Agente | PR; este log |

## Verificação

- `revisao_requisitos.py auditar` nos módulos 00, 01, 03, 06 e 07; teste com `estado.json` alterado (hash de RF e rodada posterior) detecta os dois casos.
- `dados_de_exemplo.py verificar`: 18 valores em 13 protótipos, sem diferença; um tom trocado de propósito é acusado.
- `especificacao.py gerar` e `verificar` nos módulos 01 e 06, sem erro novo. Exemplos da saída em `99-temp/ep22-exemplos/` da worktree (fora do git).
- `verificar_merge.py todos --base origin/claude/project-thread-c521po`: sem erro.

## Próximos passos sugeridos

- Depois do merge dos PRs 24 e 26: `especificacao.py gerar <modulo>` (com `/merge-seguro`), tirar `APARELHOS` para `dispositivos.json` (BKL-016) e as tags de plataforma no Gherkin (BKL-012).
- Na próxima reaprovação do módulo 01: BKL-008 (front matter da tela), BKL-010 e BKL-011. (O "Menor de idade" da tela Família não é divergência: é a descrição aprovada em `RN-IDF-MEMBRO-002` e no catálogo, `family.metaDependent`; o selo é "Dependente".)
- Módulo 03: o RF-SAU-EXECUCAO-004 ganhou na r03 os cenários de treino fora do app (Live Activity no iOS, notificação fixa no Android, aviso só dentro do app no web), que a tela ExecucaoTreino (aprovada na r02) não mostra.
- O PR 24 (iOS) já conflita com a integração em arquivos da r05 (READMEs de tela, `estado.json`, `itens.json`), antes deste PR: resolver com `/merge-seguro`.
