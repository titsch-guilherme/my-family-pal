---
status: ativo
data: 2026-12-25
pedido: 98-prompt/2026-12-25-003-fechar-a-alimentacao.md
atualizado: 2026-12-25
resumo: Meta sugerida (MACRO-010 e -012) e alimentos do dia a dia (MACRO-013) no Android, junto com o visual da Meta e da Dieta
---
# 2026-12-25: meta sugerida e alimentos do dia a dia no Android

Segundo PR da frente 4 (`98-prompt/2026-12-25-003-fechar-a-alimentacao.md`). Leva também a Meta e a Dieta e alergias da frente 3 (`2026-12-25-meta-e-dieta-no-android.md`): cinco telas da Meta só chegam a 95% com as linhas das duas frentes, e separadas o portão pararia na primeira.

- **RF-ALI-MACRO-010 e -012:** a tela "Calcular uma meta sugerida" e o aviso de que o peso mudou desde a sugestão. Peso e alvo aparecem na unidade do membro. Dependente não recebe sugestão (RN-ALI-MACRO-004). A DEC-748 deixa de valer para o Android e continua para o iPhone.
- **RF-ALI-MACRO-013:** "Alimentos do dia a dia", com o limite de 20 e os alimentos excluídos fora da conta, como no serviço. Quem vê e muda a meta vê e muda a lista (RN-ALI-MACRO-017). O alimento composto também entra (RF-ALI-ALIMENTO-018 C04).
- **RN-ALI-MACRO-012 (DIV-1952):** "Restaurar a distribuição do objetivo" usava sempre 50/20/30. Agora usa a do objetivo de peso do membro (45/25/30 para perder peso); sem objetivo, ou para dependente, vale a de manter o peso.
- **DIV-1722:** a meta de outro adulto não mostra mais a "Última alteração".
- `BigCalories` (número e unidade) e o modo estreito do `MfpMacroSplit` são do design system: abaixo de 290 dp, os nomes dos macros cabem inteiros.
- **RF-ALI-MACRO-009 C02 (DIV-200):** quando os percentuais não somam 100%, o anel mostra a soma (105%), como no web (PR 722).
- **RF-ALI-MACRO-004:** o Cardápio relê a semana quando volta à frente (PR 717); aqui entra o teste de que a meta mudada em outra tela aparece nele.

Falta: as jornadas Maestro da meta sugerida e do dia a dia, que podem entrar depois do merge (DEC-673).
