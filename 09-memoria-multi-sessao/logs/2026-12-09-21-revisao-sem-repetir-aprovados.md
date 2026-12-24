---
id: MEM-LOG-2026-12-09-21
iteracao: 21
status: ativo
data: 2026-12-09
executado_por: Claude (Opus 5.5)
pedido: "98-prompt/2026-12-09-003-revisao-sem-repetir-aprovados-e-artefatos.md (feedback de ADR-0015 e SAU-P-17 na r01 do módulo 03)"
atualizado: 2026-12-09
resumo: "Revisão de requisitos não repete itens já aprovados ou decididos (inclusive em outro módulo) e audita artefatos anexos (`_artefatos/`)"
---

# Iteração 21: revisão sem repetir o que já foi aprovado, e artefatos anexos

## O que foi feito

| Onde | Mudança |
|---|---|
| `10-revisoes-de-requisitos/_ferramentas/revisao_requisitos.py` | Lê o `estado.json` de **todos** os módulos (`carregar_estado_global`): ADR, componente e artefato aprovados na revisão de um módulo valem nos outros (decisão mais recente). Itens já aprovados ou decididos (rodada anterior, documento, `3-aprovado/`, pergunta decidida no README, sugestão aprovada ou rejeitada com a resposta no feedback) saem da lista de decisão e vão para "Já aprovados ou decididos", recolhida em cada seção, com status e rodada/módulo. `itens.json` ganha `resolvido`. `reabrir --propagar` grava a invalidação no módulo onde o item foi aprovado. |
| Mesmo script | Novo tipo `ART` (chave `ART:<artefato>`): artefatos anexos aos requisitos em `01-requisitos-funcionais/_artefatos/<artefato>/` (README com `id`, `status`, `titulo`, `requisitos` com curinga, `modulos`; dados `.json`). Verificação "Artefatos anexos aprovados" por RF, seção na página de revisão com prévia em tabela, propagação do `status` no front matter. |
| `11-especificacoes/_ferramentas/especificacao.py` | Usa o estado global para a prontidão. |
| Skills `auditar-requisito`, `revisar-requisito` e `10-revisoes-de-requisitos/README.md` | Documentam as duas regras. |

Teste (árvore de main + PR 14): a r02 do módulo 03 pede decisão de 59 itens (60 com um artefato de teste), contra 109 da r01; 24 perguntas, 5 ADRs, 17 componentes e 4 telas aparecem como já decididos. Módulos 01 e 06 mantêm 44/44 e 42/42 RFs prontos.
