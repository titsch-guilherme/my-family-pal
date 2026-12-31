---
status: ativo
data: 2026-12-31
resumo: "iPhone com letra grande: o que falta conferir no simulador e num aparelho de verdade, e o item da DIV-2393 para a rodada do 07"
pedido: 98-prompt/2026-12-31-conferencia-do-iphone-com-letra-grande.md
atualizado: 2026-12-31
---
# 2026-12-31: conferência do iPhone com letra grande

Continua `2026-12-31-letra-grande-no-inicio-do-iphone.md` (PR 1080). Nada desta lista foi conferido ainda.

## No simulador

- iPad mini e iPad de 13 polegadas em 200%, em pé e deitado: Início, Família, Preferências e "Personalizar navegação".
- iPhone deitado em 200%, nas mesmas telas.
- Letra máxima (AX5): Início e Família.
- Árvore de acessibilidade, a que o VoiceOver lê: o texto de cada linha uma vez só (as palavras escondidas que medem o item de lista não podem aparecer), e a ordem título, "Dispensar" e passos no guia.
- `DIV-2393`: imagens do app em 200% para a rodada do 07 e as abas do guia já com o conserto.

## Só num iPhone de verdade

- VoiceOver ligado: ordem da leitura e foco depois de dispensar um aviso; mover uma seção em "Personalizar navegação"; percorrer as abas do guia.
- Gesto de escape do VoiceOver ao excluir um objetivo (`DIV-2615`, da thread do treino).
- Arrastar em "Personalizar navegação" com o dedo, em 200%: no simulador, um arrasto rápido não moveu a linha, e um lento moveu.
- Manter pressionado um item da barra inferior com letra grande: o sistema mostra o rótulo ampliado.

## DIV-2393

- O desenho aprovado já resolve as abas do guia (README do SegmentedControl) e o título do widget quadrado (README do Widget): conserto escrito em `MfpSegmentedControl` e `MfpWidgetHead`, com testes, sem compilar.
- Para o Guilherme decidir na rodada do 07: refeições de "Cardápio de hoje", a arte do canto e os círculos.
