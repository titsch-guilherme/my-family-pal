# Relatório da carga alimentos-base 2026-12-24.3

Gerado por `codigo/ferramentas-de-carga/alimentos/gerar.ts` (ADR-0074). 8157 itens, 60 descartados.

## Descartados por motivo

| Motivo | Itens |
|---|---|
| sem energia, proteína, carboidrato ou gordura | 50 |
| valores impossíveis | 10 |

## Heurísticas

- **Alérgenos e dietas:** o USDA não traz alérgenos nesses conjuntos. O gerador marca por palavras do nome e pelo grupo do USDA (`allergensOf` e `notForDietsOf` em `mapeamento.ts`), errando para o lado de marcar.
- **Estado:** bebidas e nomes de suco, leite, caldo e bebida são líquidos; o resto é sólido.
- **Medidas:** as porções do USDA viram medidas próprias do item (grama por unidade da porção), sem a RACC.
- **Nomes:** em inglês, como no USDA (mercado primário dos EUA), e em pt-BR por tradução automática do nome inteiro (Translation da Apple, no aparelho; cache em `traducoes.pt-BR.json`), revista por glossário termo a termo em 2026-12-24 (revisão do PR 315), marcada `translation: machine` até a revisão por amostra (ADR-0075, opção D). Para corrigir uma tradução, mude o cache e rode com `--do-artefato`.

## Itens descartados

| Fonte | fdcId | Nome | Motivo |
|---|---|---|---|
| usda-foundation | 746775 | Salt, table, iodized | sem energia, proteína, carboidrato ou gordura |
| usda-foundation | 747430 | Beans, Dry, Medium Red (0% moisture) | sem energia, proteína, carboidrato ou gordura |
| usda-foundation | 747431 | Beans, Dry, Red (0% moisture) | sem energia, proteína, carboidrato ou gordura |
| usda-foundation | 747432 | Beans, Dry, Flor de Mayo (0% moisture) | sem energia, proteína, carboidrato ou gordura |
| usda-foundation | 747433 | Beans, Dry, Brown (0% moisture) | sem energia, proteína, carboidrato ou gordura |
| usda-foundation | 747434 | Beans, Dry, Tan (0% moisture) | sem energia, proteína, carboidrato ou gordura |
| usda-foundation | 747435 | Beans, Dry, Light Tan (0% moisture) | sem energia, proteína, carboidrato ou gordura |
| usda-foundation | 747436 | Beans, Dry, Carioca (0% moisture) | sem energia, proteína, carboidrato ou gordura |
| usda-foundation | 747437 | Beans, Dry, Cranberry (0% moisture) | sem energia, proteína, carboidrato ou gordura |
| usda-foundation | 747438 | Beans, Dry, Light Red Kidney (0% moisture) | sem energia, proteína, carboidrato ou gordura |
| usda-foundation | 747439 | Beans, Dry, Pink (0% moisture) | sem energia, proteína, carboidrato ou gordura |
| usda-foundation | 747440 | Beans, Dry, Dark Red Kidney (0% moisture) | sem energia, proteína, carboidrato ou gordura |
| usda-foundation | 747441 | Beans, Dry, Navy (0% moisture) | sem energia, proteína, carboidrato ou gordura |
| usda-foundation | 747442 | Beans, Dry, Small White (0% moisture) | sem energia, proteína, carboidrato ou gordura |
| usda-foundation | 747443 | Beans, Dry, Small Red (0% moisture) | sem energia, proteína, carboidrato ou gordura |
| usda-foundation | 747444 | Beans, Dry, Black (0% moisture) | sem energia, proteína, carboidrato ou gordura |
| usda-foundation | 747445 | Beans, Dry, Pinto (0% moisture) | sem energia, proteína, carboidrato ou gordura |
| usda-foundation | 747446 | Beans, Dry, Great Northern (0% moisture) | sem energia, proteína, carboidrato ou gordura |
| usda-foundation | 748278 | Oil, canola | sem energia, proteína, carboidrato ou gordura |
| usda-foundation | 748323 | Oil, corn | sem energia, proteína, carboidrato ou gordura |
| usda-foundation | 748366 | Oil, soybean | sem energia, proteína, carboidrato ou gordura |
| usda-foundation | 748608 | Oil, olive, extra virgin | sem energia, proteína, carboidrato ou gordura |
| usda-foundation | 789828 | Butter, stick, unsalted | sem energia, proteína, carboidrato ou gordura |
| usda-foundation | 790508 | Butter, stick, salted | sem energia, proteína, carboidrato ou gordura |
| usda-foundation | 1750348 | Oil, peanut | sem energia, proteína, carboidrato ou gordura |
| usda-foundation | 1750349 | Oil, sunflower | sem energia, proteína, carboidrato ou gordura |
| usda-foundation | 1750350 | Oil, safflower | sem energia, proteína, carboidrato ou gordura |
| usda-foundation | 1750351 | Oil, olive, extra light | sem energia, proteína, carboidrato ou gordura |
| usda-foundation | 2727566 | Chicken, drumstick, meat and skin, raw | valores impossíveis |
| usda-foundation | 2727567 | Chicken, thigh, meat and skin, raw | valores impossíveis |
| usda-foundation | 2727568 | Chicken, wing, meat and skin, raw | valores impossíveis |
| usda-foundation | 2727569 | Chicken, breast, meat and skin, raw | valores impossíveis |
| usda-foundation | 2727570 | Lamb, ground, raw | valores impossíveis |
| usda-foundation | 2727571 | Bison, ground, raw | valores impossíveis |
| usda-foundation | 2727575 | Pork, chop, center cut, raw | valores impossíveis |
| usda-foundation | 2727576 | Pork, belly, with skin, raw | valores impossíveis |
| usda-foundation | 2727577 | Pawpaw, peeled, seeded, raw | sem energia, proteína, carboidrato ou gordura |
| usda-foundation | 2727579 | Squash, spaghetti, peeled, seeded, raw | sem energia, proteína, carboidrato ou gordura |
| usda-foundation | 2727580 | Rutabaga, peeled, raw | sem energia, proteína, carboidrato ou gordura |
| usda-foundation | 2727581 | Blackberries, raw | sem energia, proteína, carboidrato ou gordura |
| usda-foundation | 2727582 | Tomatillos, dehusked, raw | sem energia, proteína, carboidrato ou gordura |
| usda-foundation | 2727583 | Cabbage, napa, leaf, destemmed, raw | sem energia, proteína, carboidrato ou gordura |
| usda-foundation | 2727584 | Leeks, bulb and greens, root removed, raw | sem energia, proteína, carboidrato ou gordura |
| usda-foundation | 2727585 | Green onion, (scallion), bulb and greens, root removed, raw | sem energia, proteína, carboidrato ou gordura |
| usda-foundation | 2727586 | Shallots, bulb, peeled, root removed, raw | sem energia, proteína, carboidrato ou gordura |
| usda-foundation | 2727587 | Juice, prune, shelf-stable | sem energia, proteína, carboidrato ou gordura |
| usda-foundation | 2727588 | Juice, pomegranate, from concentrate, shelf-stable | sem energia, proteína, carboidrato ou gordura |
| usda-foundation | 2727589 | Juice, tart cherry, from concentrate, shelf-stable | sem energia, proteína, carboidrato ou gordura |
| usda-foundation | 2747656 | Halibut, frozen, wild caught | valores impossíveis |
| usda-foundation | 2747673 | Tuna, ahi or yellowfin, frozen, wild caught | valores impossíveis |
| usda-foundation | 2747675 | Watermelon, seedless, flesh only, raw | sem energia, proteína, carboidrato ou gordura |
| usda-foundation | 2758975 | Rhubarb, stalk, raw | sem energia, proteína, carboidrato ou gordura |
| usda-foundation | 2758976 | Cranberries, dried, sweetened | sem energia, proteína, carboidrato ou gordura |
| usda-foundation | 2758977 | Grapefruit, raw | sem energia, proteína, carboidrato ou gordura |
| usda-foundation | 2758978 | Plums, dried (prunes), uncooked | sem energia, proteína, carboidrato ou gordura |
| usda-foundation | 2758979 | Raisins, golden, seedless | sem energia, proteína, carboidrato ou gordura |
| usda-foundation | 2758980 | Raisins, dark, seedless | sem energia, proteína, carboidrato ou gordura |
| usda-foundation | 2758981 | Edamame, frozen, prepared | sem energia, proteína, carboidrato ou gordura |
| usda-foundation | 2758986 | Mayonnaise, Regular | sem energia, proteína, carboidrato ou gordura |
| usda-foundation | 2758987 | Salad dressing, Italian dressing, commercial, regular | sem energia, proteína, carboidrato ou gordura |
