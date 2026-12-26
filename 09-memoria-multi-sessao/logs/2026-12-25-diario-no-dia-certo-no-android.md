---
status: ativo
data: 2026-12-25
resumo: "Diário do Android: \"Ver diário\" abre o dia do registro, e o total não volta atrás (RF-ALI-DIARIO-003)"
pedido: 98-prompt/2026-12-25-003-fechar-a-alimentacao.md
atualizado: 2026-12-25
---
# 2026-12-25: o Diário do Android no dia certo

- Defeito (DIV-1973, jornada 02/03 contra dev): depois de olhar "Ontem" e voltar a "Hoje", "Ver diário" trazia o Diário que tinha ficado em "Ontem", e o registro seguinte entrava em ontem. Reproduzido no app inteiro da variante mock (`DiaryAcrossDaysMockedTest`).
- Agora "Ver diário" leva a pessoa e o dia do registro ao Diário que abre.
- O dia aparece assim que chega, sem esperar os favoritos, e uma leitura antiga não cobre uma nova (`RfAliDiario003ReleituraTest`).
- Web e iPhone conferidos no código: não registram no dia errado. O iPhone também espera os favoritos antes de mostrar o dia; fica com a thread de lá.
- A jornada 02/03 é repetida no aparelho depois do merge (DEC-673).
