---
status: ativo
resumo: "Rodada r18 do 02 e r16 do 00 (feedbacks da alimentação, parte 1)"
---
# 2026-12-19: Rodada r18 do 02 e r16 do 00 (primeira rodada de feedbacks)

- Pedido: primeira rodada de feedbacks da alimentação. A ordem foi mudada para o ALI-01 vir primeiro, porque ele destrava o guia do Início.
- Mudanças da DEC-526:
  - deslizar muda o dia no Diário e a semana no Cardápio (RF-ALI-DIARIO-002 C06 e RF-ALI-CARDAPIO-008 C03);
  - o Diário é a primeira seção da Alimentação (RN-APP-NAV-008, r16 do 00);
  - "Comi o planejado" abre uma folha com os itens e o botão "Registrar tudo", e o diário guarda um registro por item (RN-ALI-DIARIO-007, RF-ALI-DIARIO-006 C05);
  - trocar um item ou uma receita sugere a quantidade que mantém as calorias (RN-ALI-DIARIO-020 nova e RN-ALI-CARDAPIO-009).
- ALI-01: o guia de primeiro uso do cardápio (RF-ALI-CARDAPIO-013, RN-ALI-CARDAPIO-014) e o componente novo SetupGuide, que o Início vai reaproveitar (BL-INI-GUIA-01). A ALI-P-37 / PQ-377 foi aceita: o guia pede 2 receitas de café da manhã, 3 de almoço e jantar e 2 de lanche.
- Divergências:
  - DIV-204: o cardápio mostra a refeição pelo nome, sem horário;
  - DIV-205: ao repetir uma refeição, a pessoa escolhe a refeição de destino;
  - DIV-321: os favoritos vêm primeiro na busca;
  - DIV-330: correção mecânica no README do Cardápio.
- Aprovação: Guilherme aprovou as duas rodadas em 2026-12-19 às 12:48 UTC ("R18 e r16 aprovados"). Elas foram registradas e propagadas, e o SetupGuide foi para `3-aprovado`.
- Na mesma mensagem, ele respondeu às perguntas da parte 2:
  - 1A: alimentos do dia a dia descontados da meta no cardápio;
  - 2A: avisos dispensáveis por membro e empilhados;
  - 3A: o alimento composto tem os macros calculados pelos ingredientes e pode entrar no cardápio pela mesma regra do alimento avulso.
- Próximo: rodada da parte 2 (ALI-04, ALI-06, alimento composto e CAR-04). Depois, o código das telas aprovadas no web, no Android e no iPhone, com as chaves do catálogo.
