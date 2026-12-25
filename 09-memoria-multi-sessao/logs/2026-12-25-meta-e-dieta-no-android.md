---
status: ativo
data: 2026-12-25
resumo: "Android: Meta de macros e Dieta e alergias no layout do protótipo; aviso de saúde só na primeira abertura"
pedido: 98-prompt/2026-12-25-010-visual-da-alimentacao-no-android.md
atualizado: 2026-12-25
---
# 2026-12-25: Meta e Dieta e alergias no Android

- Pedido: segundo PR da frente 3 do fechamento do módulo 02 (visual do Android), depois do PR 708.
- As duas telas usam a mesma estrutura do protótipo: escolha do membro em chips (a mesma do Diário), painéis, campos dos macros em duas colunas a partir de 600 dp, histórico com "Meta criada" e a ação de remover só para a própria pessoa e os dependentes.
- O aviso de saúde da Dieta aparece só na primeira abertura (porta `HealthNoticeSeen`, guardada nas preferências do aparelho), como no protótipo.
- Os estados da Meta que dependem de linhas ainda sem código no Android (sugestão, dia a dia e "Definida por") ficam para o PR da frente 4, que acrescenta `RF-ALI-MACRO-010`, `-012` e `-013` em cima deste. Ela já mediu todos acima de 95% com os dois juntos.
