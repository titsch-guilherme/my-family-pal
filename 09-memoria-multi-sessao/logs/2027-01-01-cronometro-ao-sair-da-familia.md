---
status: ativo
data: 2027-01-01
resumo: "No web, o cronômetro de Tarefas para também ao sair da família sem sair da conta (DIV-1267); bloqueia mostrar o módulo em prod"
pedido: 98-prompt/2027-01-01-cronometro-ao-sair-da-familia.md
---

# 2027-01-01: cronômetro ao sair da família

- `forgetFamilyStorage` (`@mfp/web-runtime`) passa a avisar a página, e `onFamilyForgotten` escuta. Tarefas apaga a cópia da memória e relê o cronômetro: ele para, não avisa o fim e não volta a ser gravado.
- O aviso sai pela janela do navegador, para chegar a um módulo mesmo que ele traga a própria cópia do pacote.
- O teste novo falha sem a mudança do `use-timer.tsx`.
- Vale antes de mostrar o módulo 08 em prod (DIV-1267). Dev não espera.
- Observado, sem mudar: o calendário e a comemoração do Início também guardam cópia na memória, sem nome nem título.
