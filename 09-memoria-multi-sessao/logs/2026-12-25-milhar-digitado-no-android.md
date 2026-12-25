---
status: ativo
data: 2026-12-25
resumo: "\"1.500\" digitado em português é 1500 nos campos da alimentação do Android (DEC-2011)"
pedido: 98-prompt/2026-12-25-003-fechar-a-alimentacao.md
atualizado: 2026-12-25
---
# 2026-12-25: o ponto do milhar nos campos do Android

- O iPhone preenchia "1.500" e lia 1,5. No Android os campos já eram preenchidos sem o separador, mas "1.500" digitado pela pessoa também era lido como 1,5.
- Em inglês vale o mesmo para a vírgula ("1,500"); "1.500,5" é 1500,5 e "0.500" segue 0,5.
- `typedNumber` (`core:common`) é a leitura única dos campos de número de alimentos, receitas e cardápio.
- Web e iPhone seguem a mesma decisão em PRs próprios.
- DEC-2011 confirmada pelo Guilherme (2026-12-25 16:16 UTC).
