# Relatório da carga alimentos-de-marca 2026-12-25.1

Gerado por `codigo/ferramentas-de-carga/alimentos-de-marca/gerar.ts` (ADR-0074, `RN-ALI-ALIMENTO-022`) a partir do Open Food Facts (ODbL). A fonte tem 4982859 produtos, 1017687 vendidos nos EUA; o mais recente foi editado em 2026-12-24. Entraram 721930 produtos.

## Descartados por motivo

| Motivo | Produtos |
|---|---|
| código interno de loja | 71405 |
| código inválido | 69239 |
| código repetido | 2 |
| não é alimento | 2340 |
| sem calorias, proteína, carboidrato ou gordura | 126180 |
| sem nome | 18045 |
| valores impossíveis | 8421 |
| valores só do produto preparado | 125 |

## O que entrou

| Dado | Produtos |
|---|---|
| com marca | 496659 |
| com porção do rótulo | 529481 |
| com algum alérgeno declarado | 213718 |
| com nome em português na fonte | 440 |
| líquidos | 64421 |

| Categoria | Produtos |
|---|---|
| other | 381788 |
| sweets-and-desserts | 86467 |
| snacks | 46857 |
| sauces-and-condiments | 39594 |
| beverages | 39115 |
| prepared-meals | 22039 |
| dairy | 21896 |
| grains-and-cereals | 11555 |
| vegetables | 11394 |
| bread-and-bakery | 10305 |
| pork | 9363 |
| pasta | 6912 |
| fish-and-seafood | 6870 |
| fats-and-oils | 6826 |
| nuts-and-seeds | 6139 |
| fruits | 5773 |
| poultry | 2335 |
| eggs | 2167 |
| legumes | 2057 |
| plant-protein | 1962 |
| beef | 516 |

## Regras do gerador

- **Valores declarados:** o Open Food Facts completa rótulos vazios com valores estimados pelos ingredientes. Um valor estimado não conta: sem calorias e macros declarados, o produto fica fora.
- **0 kcal com macros** (mais de 50 kcal pela conta 4/4/9) é rótulo em branco e conta como sem calorias.
- **Código:** dígito verificador conferido. Códigos que a loja imprime para si (prefixos 02 e 20 a 29, com o peso ou o preço dentro) ficam fora, porque o mesmo código é outro produto na loja seguinte.
- **Alérgenos:** os declarados e os de "pode conter". A fonte junta o trigo em "glúten", então o produto marca os dois.
- **Estado:** líquido quando o rótulo mede a porção em mL.
