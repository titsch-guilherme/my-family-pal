---
status: ativo
data: 2027-01-02
resumo: "Jornada 04/10 do Android: no modo treino a tela não apaga (RF-IA-TREINO-002 C04); o C03 depende da DIV-2839"
pedido: 98-prompt/2027-01-02-tela-acesa-no-modo-treino-android.md
---

# 2027-01-02: a tela acesa no modo treino, no Android

- A jornada 04/04 deixava o C04 de fora porque "ninguém vê de fora" que a tela não apaga. Dá para ver por comparação: a mesma espera parada, no modo treino e fora dele.
- O emulador costuma ter a tela que nunca apaga. `scripts/tela-que-apaga.mjs` põe o limite em 60 s durante a jornada e devolve os ajustes do aparelho depois, também quando ela falha.
- São 60 s porque o começo do Maestro e a conversa antes do treino podem passar de 30 s sem toque. A jornada espera o dobro.
- A primeira rodada no Air falhou no começo: o tempo conta do último toque, e o emulador, parado havia minutos, apagou assim que o limite mudou. O preparo agora apaga e acorda o aparelho, e a conta recomeça.
- A jornada fica sozinha, e não dentro da 04/04: o limite curto atrapalharia as outras esperas.
- A revisão mostrou que as rodadas comuns a fariam falhar sempre. Agora a jornada declara o preparo numa tag (`preparo-tela-que-apaga`), e o `auditoria_dev.py` a roda à parte, por dentro dele. Mudar o script também pede a jornada de novo. O `rodar.sh` ficou igual: mudá-lo venceria todas as jornadas.
- **C03 (alvos grandes) fica sem jornada:** o requisito pede 56 por 56, e o componente aprovado tem 44 e 48 (`DIV-2839`).
