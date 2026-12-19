# Rodada r27 do módulo 03: catálogo do CSV e "por lado" (FB-EXR-03 e FB-EXR-04)

Pedido do Guilherme em 2026-12-19: usar só o `per-side-catalogo.csv`, colocar os 527 novos e completar o que falta.

## O que mudou (4 itens para decidir)

1. **Artefato catálogo de exercícios:** 1.414 exercícios (887 + 527 novos do CSV). Nos novos, nome e equipamento vêm do CSV; músculos, tipo de registro, sinônimos e passos em pt-BR e en-US foram escritos pelo Claude. `perSide` em todos: 484 com "por lado" (245 antigos, 239 novos). O gerador lê o CSV e os novos (`novos-do-csv.json`).
2. **Artefato catálogo de textos:** chave `health.perSide` ("por lado", "per side").
3. **Capacidade exercícios:** a `RN-SAU-EXERCICIO-002` ganha o rótulo "por lado".
4. **Tela BibliotecaExercicios:** as linhas de exercício unilateral terminam com "· por lado" (13 linhas nos estados lista, inglês, filtro e trocar). A consistência do protótipo não achou bloqueio.

## Para você decidir junto (recomendação primeiro)

- **Oito nomes repetidos** entre exercícios ativos, quase todos linhas do CSV que são o mesmo exercício com outra grafia. **Recomendo inativar a cópia nova** (o id fica, some da busca):
  - Supino declinado no Smith com pegada aberta: `decline-smith-press` (antigo) e `smith-machine-wide-grip-decline-bench-press` (novo).
  - Extensão lombar no chão: `lower-back-curl` (antigo) e `prone-back-extension` (novo).
  - Elevação lateral unilateral com halter: `one-arm-side-laterals` (antigo) e `one-arm-dumbbell-lateral-raise` (novo).
  - Tríceps francês com barra W: `ez-bar-overhead-triceps-extension` e `ez-bar-french-press` (os dois novos).
  - Tríceps testa com barra e pegada supinada: três novos (`reverse-grip-barbell-skull-crusher`, `reverse-grip-barbell-triceps-extension`, `reverse-grip-barbell-lying-triceps-extension`).
  - Coice de tríceps alternado com halteres: `alternating-dumbbell-tricep-kickback` e `alternating-dumbbell-triceps-kickback` (novos).
  - Cem do Pilates: `hundreds` e `pilates-hundred` (novos).
  - Deslizamento de perna deitado: `leg-slide` e `supine-leg-slide` (novos).
- **"Por lado" fora da biblioteca:** hoje só a linha da biblioteca mostra. **Recomendo deixar assim nesta rodada** e levar para o plano e a execução ("12 por lado") só se você pedir.
- **Inativos que o CSV marca como unilaterais:** Prancha lateral (`side-bridge`) e Abdominal canivete lateral (`side-jackknife`) estão inativos desde a geração. **Recomendo reativar os dois**, que são exercícios comuns; os de pescoço continuam inativos.

## Efeitos já conferidos

- Troca do Pullover com halter (`RN-SAU-TREINO-014`): a primeira sugestão passa a ser "Flexão com remada renegada com halteres", depois "Pullover com anilha na bola de pilates". A referência das trocas foi atualizada.
- Busca por "serrote": a remada unilateral com halter continua em primeiro, seguida das variações novas (Smith, bola, pegada supinada).
- Testes: contratos 411, serviço de saúde 226 e 90, web treinos 248, iPhone treinos 172, Android treinos 478, todos verdes.
