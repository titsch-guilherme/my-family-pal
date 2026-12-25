---
status: ativo
resumo: "Rodada r19 do 02 (feedbacks da alimentação, parte 2)"
---
# 2026-12-19: Rodada r19 do 02 (primeira rodada de feedbacks, parte 2)

- Pedido: a parte 2 da rodada de feedbacks da alimentação, com as respostas 1A, 2A e 3A da r18 e o catálogo de receitas da planilha do responsável.
- ALI-04, avisos do cardápio (2A):
  - vários avisos viram um só, que se expande (componente novo BannerStack);
  - cada aviso pode ser dispensado, some só para quem o dispensou e volta quando o cardápio é gerado ou ajustado;
  - regras: RF-ALI-CARDAPIO-009 C04 a C06 e RN-ALI-CARDAPIO-015;
  - o item duplicado do backlog foi renomeado para BL-ALI-CARDAPIO-02.
- ALI-06, alimentos do dia a dia (1A): RF-ALI-MACRO-013, RN-ALI-MACRO-017 e RN-ALI-CARDAPIO-016. Eles ficam na Meta nutricional e o cardápio desconta as calorias deles da meta.
- Alimento composto (3A): RF-ALI-ALIMENTO-018 e RN-ALI-ALIMENTO-020. Os macros vêm dos ingredientes, e ele é cadastrado pela opção "Pelos ingredientes".
- Ajuste pedido pelo responsável na própria r19 (18:57 UTC): a família marca em que refeições cada alimento entra no cardápio gerado.
  - Vale para os alimentos do catálogo base, os da família e os compostos. O exemplo é o café com leite, no café da manhã e nos lanches.
  - Regras: RF-ALI-ALIMENTO-019 e RN-ALI-ALIMENTO-021. A RN-ALI-CARDAPIO-006 passou a aceitar esses alimentos, e a RN-ALI-ALIMENTO-020 foi ajustada.
  - Tela: estado `refeicoes` de Alimentos.
- CAR-04, receitas do app (BL-ALI-CARGA-02, DEC-521):
  - RF-ALI-RECEITA-010 (filtro "Do app" e "Adicionar à família") e RF-ALI-RECEITA-011 (carga pela planilha, com lista para revisão);
  - RN-ALI-RECEITA-011 a 013;
  - estados `catalogoBase` e `detalheBase` em Receitas.
- Aprovação: Guilherme aprovou a r19 em 2026-12-19 às 19:13 UTC ("Ok, r19 aprovado").
  - Antes, as 12 aprovações invalidadas pelas mudanças foram reabertas com `reabrir --propagar`.
  - Depois, a rodada foi registrada e propagada. As quatro telas e o BannerStack estão em `3-aprovado`.
- Próximo:
  - código do ALI-01 e do ALI-03 no Android e no iPhone;
  - ALI-02, ALI-07 e ALI-08 nas três plataformas;
  - código da r19 nas três plataformas;
  - carga de receitas depois da carga de alimentos.
