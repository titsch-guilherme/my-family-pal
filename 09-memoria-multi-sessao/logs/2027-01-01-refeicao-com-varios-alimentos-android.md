---
status: ativo
data: 2027-01-01
resumo: "Refeição do cardápio com vários alimentos no Android, com a busca do Diário (RF-ALI-CARDAPIO-021)"
pedido: 98-prompt/2027-01-01-refeicao-com-varios-alimentos-android.md
---

# 2027-01-01: refeição do cardápio com vários alimentos, no Android

- A busca é a do Diário, aberta pelo cardápio (`MfpRoute.MenuFoodSearch`, em `feature/foods`). O que foi escolhido volta por `PickedFoods`, em `core/navigation`, porque um módulo de tela não depende de outro. Sair da conta limpa o que ficou à espera.
- "Ver todas" e a folha "Trocar a receita" saem do Android. No iPhone continuam até o PR dele, por isso `cardapio-trocar-nao-lida` e `cardapio-montar-todas` ficam no roteiro só para o iPhone.
- "Ajustar refeição" mostra cada item com a quantidade de quem olha. Mudar um item e depois pôr ou tirar outro mantém a mudança, com a prévia do serviço (`DIV-2701`).
- "Comi o planejado" lista os itens lado a lado e registra todos de uma vez.
- `adicionar-alimento-cardapio-nao-lida` e `adicionar-alimento-cardapio-sem-lista` são só evidência: o protótipo não tem o desenho desses dois estados.
- A jornada `02-alimentacao/39-refeicao-com-varios-alimentos` cobre C01 a C07, C09, C10 e C12. As outras jornadas do cardápio seguem a busca nova no Android e a tela antiga no iPhone.
- A virada do dia (`RN-ALI-CARDAPIO-028`: `RF-ALI-CARDAPIO-001` C03 e `RF-ALI-DIARIO-001` C05) entrou no mesmo PR: à meia-noite, a tela aberta passa para o dia novo, como no web.
- **Falta:** o iPhone.
