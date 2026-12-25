# Relatório da carga alimentos-de-marca 2026-12-25.2

Gerado por `codigo/ferramentas-de-carga/alimentos-de-marca/gerar.ts` (ADR-0074, `RN-ALI-ALIMENTO-022`) a partir do Open Food Facts (ODbL). A fonte tem 4984293 produtos, 1017941 vendidos nos EUA; o mais recente foi editado em 2026-12-25. Entraram 722090 produtos.

## Descartados por motivo

| Motivo | Produtos |
|---|---|
| código interno de loja | 71435 |
| código inválido | 69244 |
| código repetido | 2 |
| não é alimento | 2340 |
| sem calorias, proteína, carboidrato ou gordura | 126240 |
| sem nome | 18042 |
| valores impossíveis | 8423 |
| valores só do produto preparado | 125 |

## O que entrou

| Dado | Produtos |
|---|---|
| com marca | 496816 |
| com porção do rótulo | 529610 |
| com algum alérgeno declarado | 213765 |
| com nome em português na fonte | 440 |
| líquidos | 64444 |

| Categoria | Produtos |
|---|---|
| other | 381163 |
| sweets-and-desserts | 86667 |
| snacks | 46918 |
| sauces-and-condiments | 39661 |
| beverages | 39187 |
| prepared-meals | 22116 |
| dairy | 21926 |
| grains-and-cereals | 11587 |
| vegetables | 11416 |
| bread-and-bakery | 10359 |
| pork | 9403 |
| pasta | 6932 |
| fish-and-seafood | 6896 |
| fats-and-oils | 6831 |
| nuts-and-seeds | 6147 |
| fruits | 5794 |
| poultry | 2353 |
| eggs | 2169 |
| legumes | 2061 |
| plant-protein | 1988 |
| beef | 516 |

## Regras do gerador

- **Valores declarados:** o Open Food Facts completa rótulos vazios com valores estimados pelos ingredientes. Um valor estimado não conta: sem calorias e macros declarados, o produto fica fora.
- **0 kcal com macros** (mais de 50 kcal pela conta 4/4/9) é rótulo em branco e conta como sem calorias.
- **Código:** dígito verificador conferido. Códigos que a loja imprime para si (prefixos 02 e 20 a 29, com o peso ou o preço dentro) ficam fora, porque o mesmo código é outro produto na loja seguinte.
- **Alérgenos:** os declarados e os de "pode conter". A fonte junta o trigo em "glúten", então o produto marca os dois.
- **Cópia aberta:** o arquivo dos produtos traz a fonte e a licença na primeira linha e é o mesmo que qualquer pessoa pode baixar (`RN-IDF-SOBRE-009`).
- **Estado:** líquido quando o rótulo mede a porção em mL.
