---
status: ativo
data: 2026-12-30
resumo: "Corrigir uma série no resumo do treino do web diz 'Série 1 · lb' para quem usa libras (DIV-520)"
pedido: 98-prompt/2026-12-30-libras-no-resumo-do-web.md
atualizado: 2026-12-30
---
# 2026-12-30: libras no resumo do treino do web

- **Web (`DIV-520`, `RF-SAU-EXECUCAO-013` C02):** o campo que corrige uma série junta dois textos que já existem, "Série 1" e a unidade de quem usa, como o Android já faz na main. O catálogo de textos não mudou. O rótulo acompanha a unidade também quando a preferência chega com o campo aberto.
- **Android:** já estava corrigido na main; nada mudou.
- **Sobra:** `summary.setWeight` não tem mais uso em nenhum app e pode sair do catálogo num PR próprio.
- **Espera:** PR, portão G0, capturas e registro de validação ficam para depois do gate final da Saúde.
