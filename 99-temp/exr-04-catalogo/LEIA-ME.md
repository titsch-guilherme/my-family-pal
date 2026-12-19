# Conciliação do catálogo de exercícios com catalogo_de_exercicios_draft.csv (2026-12-16)

Feedbacks: FB-EXR-03 (rótulo "por lado") e FB-EXR-04 (conciliar o catálogo com o CSV). Nada disso foi gravado no repositório; os arquivos abaixo são a proposta pronta para entrar no ART-EXERCICIOS.

## Resultado

- O CSV tem 1.225 linhas e 1.216 nomes distintos.
- 679 nomes já existem no catálogo e apontam para 549 exercícios distintos (112 exercícios recebem mais de um nome do CSV).
- 537 nomes não existem hoje. Eles viraram 527 entradas novas, porque 10 nomes repetiam o mesmo exercício com outra grafia.
- 323 decisões têm confiança "media"; a coluna `nota` do CSV de conciliação diz o que foi suposto.
- 7 nomes caem em entradas que estão inativas no catálogo: side-bridge, push-press, lying-face-up-plate-neck-resistance, lying-face-down-plate-neck-resistance, side-jackknife e iron-cross. Decidir se elas voltam a ficar ativas.
- O catálogo proposto fica com 1.414 exercícios (887 de hoje + 527), versão 2026-12-16, e passa no schema proposto.

## "Por lado"

- Cada exercício, do catálogo atual e dos novos, foi marcado como unilateral ou não: 245 do catálogo atual e 239 dos novos são unilaterais.
- Regra decidida pelo Guilherme em 2026-12-16: todo exercício unilateral recebe o rótulo, com ou sem halter (`perSide = unilateral`). São 245 do catálogo atual e 239 dos novos, 484 no total.
- `per-side-catalogo.csv` traz as colunas unilateral e per_side para os 1.414 exercícios.
- O schema hoje não aceita campos extras (additionalProperties false), então a proposta adiciona `perSide` (boolean, opcional) em `catalogo-de-exercicios.schema.proposto.json`.

## Arquivos

- `conciliacao-csv-x-catalogo.csv`: uma linha por nome do CSV, com a decisão (já existe, novo, novo repetido), o id no catálogo, o nome em pt-BR, a confiança, unilateral, per_side e a nota.
- `novos-exercicios.json`: as 527 entradas novas no formato do catálogo curado (sem `translation` e `source`, `illustration` null), com nomes, sinônimos e passos em pt-BR e en-US.
- `catalogo-de-exercicios.proposto.json`: o catálogo inteiro com as novas entradas e `perSide` em todas.
- `catalogo-de-exercicios.schema.proposto.json`: o schema com o campo `perSide`.
- `per-side-catalogo.csv`: a lista de todos os exercícios com unilateral e per_side.

## Pontos para revisar

- Variações com bola suíça, alternadas, unilaterais, sentadas e de Smith viraram entradas novas quando o catálogo só tinha outra variação. Boa parte das 527 pode ser fundida com a base se a variação não importar para o registro. A nota de cada linha diz com qual.
- Nomes vagos foram interpretados (por exemplo French press, Dublin press, Crescent Moon Pose, Reach and Catch, exercícios de pescoço com "shoulders" como músculo porque a lista não tem pescoço). Os passos dessas entradas são a melhor leitura e precisam de conferência.
- Equipamento do CSV que parecia errado foi corrigido pelo movimento (por exemplo preacher curl alternada com halteres marcada como Strength Machine). Está na nota.
- O catálogo já tem quase duplicatas próprias (por exemplo dois supinos inclinados com pegada neutra e duas extensões de tríceps com dois halteres).
- Ao aplicar, o gerador (`codigo/ferramentas-de-carga/exercicios/gerar.ts`) e as cópias embutidas no Android, no iOS e na web precisam ser regenerados, e as telas precisam mostrar o rótulo "por lado".
