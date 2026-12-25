---
status: ativo
resumo: "Rodada r30 do 02 aberta: RF-ALI-ALIMENTO-021, o alimento composto rende de 1 a 50 porções, com o campo 'Rende (porções)' no protótipo Alimentos"
---
# 2026-12-25: Porções no alimento composto

- Pedido do Guilherme: dizer que os ingredientes rendem 5 porções, em vez de registrar a panela inteira.
- **Escrito:** `RF-ALI-ALIMENTO-021`, `RN-ALI-ALIMENTO-023`, casos de teste e linha na matriz; o protótipo `Alimentos` ganha o campo em `criarComposto` e os estados `criarCompostoPorcoes` e `criarCompostoErro`.
- O RF é novo, e não uma mudança no `RF-ALI-ALIMENTO-018`, para não invalidar a aprovação dele enquanto o iPhone o implementa.
- **Falta:** a aprovação do Guilherme (r30) e, depois dela, o serviço, o web, o Android e o iPhone, um PR por vez.
- **Atenção no serviço:** `openComposites` (`domain/menu.ts`) divide os ingredientes por `servings: 1` fixo; com mais de uma porção, o cardápio e a lista de compras contariam a panela inteira.
