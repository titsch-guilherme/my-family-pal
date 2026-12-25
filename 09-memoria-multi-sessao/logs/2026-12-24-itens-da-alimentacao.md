---
status: ativo
resumo: "Itens da alimentação (módulo 02): alimento composto no serviço e no web (`RF-ALI-ALIMENTO-018`); depois alimentos do dia a dia, carga das receitas e receitas do app"
---
# 2026-12-24: itens da alimentação que vieram da lista de compras

- Pedido: os quatro itens que o Guilherme autorizou para depois do PR 475 ([prompt](../../98-prompt/2026-12-24-005-itens-da-alimentacao.md)). Faixa: DEC, DIV e PQ 1670 a 1689 (usadas: DEC-1670, DEC-1671, DIV-1670, DIV-1671).
- Ordem, um PR por vez, cada um a partir da `main`: alimento composto (`RF-ALI-ALIMENTO-018`), alimentos do dia a dia (`RF-ALI-MACRO-013`), carga do catálogo base de receitas (`RF-ALI-RECEITA-011`) e receitas do app na família (`RF-ALI-RECEITA-010`). Serviço e web; Android e iOS depois, no Mac.
- PR 1, alimento composto: `CMD-CreateCompositeFood`, `CMD-UpdateCompositeFood` e a composição no `QRY-GetFood`. O composto é um alimento da família com `composition`; busca, diário e refeições do cardápio já valem para ele. O recálculo em cadeia fica em `application/made-with.ts`, e a lista de compras abre os ingredientes em `domain/menu.ts` (`withOpenComposites`).
- O C04 do composto (alimentos do dia a dia) espera o PR do `RF-ALI-MACRO-013`, que apaga o adiamento (DEC-1671).
- A planilha das receitas já está nos arquivos do projeto e fica fora do repositório (DEC-521).
- Pendente: revisão depois do PR 315 (mexe nos mesmos arquivos do serviço), jornada E2E do web depois do deploy em dev, e o seletor de três opções que não cabe no celular (DIV-1671).
- Ao trazer a main com o PR 315, `CMD-CreateCompositeFood` e `CMD-UpdateCompositeFood` ganharam `locale`: os ingredientes do catálogo base guardam o nome no idioma do app, como nas receitas (DEC-347).
