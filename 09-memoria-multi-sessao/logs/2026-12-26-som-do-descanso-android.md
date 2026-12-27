---
status: ativo
data: 2026-12-26
resumo: "Som do fim do descanso (Clássico ou Grave) em Preferências e na execução do treino, no Android (RF-SAU-EXECUCAO-014)"
pedido: 98-prompt/2026-12-26-002-fechar-a-saude-no-android.md
atualizado: 2026-12-26
---
# 2026-12-26: Som do fim do descanso no Android (RF-SAU-EXECUCAO-014)

- O código é a parte do Android do PR 618, trazida para uma branch própria sobre a `main` com a base do som (PR 825), o relógio da série (PR 816) e os padrões de série (PR 540), que também muda Preferências.
- Os dois sons ficam em `:core:designsystem` (`MfpRestSound`), porque Preferências (`:feature:family`) e a execução (`:feature:workouts`) tocam o mesmo arquivo. O descanso e o relógio da série usam a mesma escolha.
- `rest_countdown.wav` do Android passa ao som de 4 s. O arquivo de mesmo nome em `05-design/design-system/sons/` só muda no PR do iPhone, que o empacota direto dessa pasta.
- Os textos `preferences.restSound*` são os do PR do web, com o destino do Android a mais. O carimbo do catálogo é refeito depois de o PR do web entrar.
- A jornada 38 entra de novo com o app apagado, no lugar do segundo aparelho do C03.
