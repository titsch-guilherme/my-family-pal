---
status: ativo
resumo: "\"No cardápio\" de um alimento e Fechar dos avisos do cardápio (módulo 02)"
---
# 2026-12-23: "No cardápio" e Fechar dos avisos (módulo 02)

- Pedido: retomar os itens em aberto de 20/12 em threads por afinidade ([prompt](../../98-prompt/2026-12-23-001-retomada-e-backoffice.md)). Esta thread cuida do ALI-06 (`RF-ALI-ALIMENTO-019`) e do "Fechar" de cada aviso do cardápio (`RN-ALI-CARDAPIO-015`), no serviço, no contrato e no web. A tela do Android fica com a thread "Retomar os feedbacks da alimentação".
- **Serviço e contrato do "No cardápio":** `CMD-SetFoodMenuMeals` guarda, por família e alimento, as refeições marcadas, também de um item do catálogo base e sem cópia. O gerador trata o alimento marcado como receita de 1 porção na medida padrão, com as mesmas regras de restrição, porção e repetição. `GetFood` devolve `menuMeals`; `GetWeeklyMenu` e `GetFoodDiary` dizem com `itemKind` e `serving` quando a refeição é um alimento (DEC-1185).
- `RF-ALI-ALIMENTO-018` (alimento composto) segue sem código; quando existir, entra na mesma marcação.
- **Web do "No cardápio":** painel no detalhe do alimento e tela "Usar no cardápio"; o alimento com a medida dele no cartão do cardápio, em "Ajustar refeição" (que consulta o alimento, não uma receita) e em "Comi o planejado". O protótipo `Alimentos` ganhou o painel no estado que faltava (DIV-1185) e o estado do dependente com conta (DIV-1187).
- **Fechar dos avisos (`RN-ALI-CARDAPIO-015`):** `CMD-DismissMenuWarnings` guarda os avisos fechados por membro e semana, com a versão do cardápio; quando ele muda, os avisos voltam (DEC-1186). No web, dois ou mais avisos viram uma pilha (`BannerStack`, novo no `ui-web`), que abre recolhida. O aviso "Rascunho" fica fora dela.
- Guilherme confirmou a DEC-1185 em 2026-12-24.
- Guilherme confirmou a DEC-1186 e o texto "Mais 1 aviso" em 2026-12-24; o protótipo `Cardapio` ganhou o estado `doisAvisos`.
- Guilherme confirmou os textos em 2026-12-24 (DEC-1187): o aviso de salvo fica e a frase de ajuda perde o artigo.
- **E2E do web contra dev:** jornadas 02/12 (alimento no cardápio e dependente) e 02/13 (avisos); a 06 abre a pilha dos avisos.
- Faixas desta thread: DEC-1185 a 1189, DIV-1185 a 1189.
