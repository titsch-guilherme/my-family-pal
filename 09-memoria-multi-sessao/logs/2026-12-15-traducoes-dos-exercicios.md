---
status: ativo
resumo: "Revisão do pt-BR e da classificação dos 842 exercícios"
---
# 2026-12-15: Revisão do pt-BR e da classificação dos exercícios gerados

- Pedido: pente fino nas traduções do ART-EXERCICIOS ([prompt](../../98-prompt/2026-12-15-002-pente-fino-traducoes-exercicios.md)).
- Revisados os 842 exercícios gerados: nome, sinônimos e passos (2.940 textos diferentes, 3.577 passos). Todos passam a `translation: reviewed`. Os 45 curados, os ids e o en-US não mudaram.
- 148 exercícios com músculos, equipamento ou tipo de registro corrigidos, com valor anterior e motivo no [`relatorio.md`](../../codigo/ferramentas-de-carga/exercicios/relatorio.md).
- A revisão mora ao lado do gerador (`revisao-*.json`, aplicada por `revisao.ts`). `gerar.ts --so-revisao` reaplica sobre o catálogo sem precisar da fonte. Não se edita o catálogo à mão.
- Achado: o schema limitava o passo a 200 caracteres e o catálogo gerado em 2026-12-14 já não passava nele. O limite dos passos virou 1.500.
- Limites: quem revisou foi o Claude, não um profissional de educação física. A lista fechada de músculos não tem adutores, trapézio nem pescoço.
- Sinônimos que ficaram de fora porque mudariam buscas já testadas: "abdominal remador" (a tolerância a erro de digitação do ADR-0076 o traria em "remada"), "serrote" no kettlebell e "caixote" (a busca por "caixote" é o exemplo de exercício da família nos testes).
- Aprovação: o ART-EXERCICIOS mudou e a aprovação da r19 deixou de valer. Guilherme aprovou a versão 2026-12-15 em 2026-12-15 14:00 UTC, no cartão de decisão da thread; registrada na rodada `2026-12-15-r20` do módulo 03, só para esse artefato.
- Um treino salvo com um exercício que trocou de tipo de registro (por exemplo, de duração para repetições) mostra os campos do tipo novo; ao editar esse treino, a pessoa informa o alvo de novo.
