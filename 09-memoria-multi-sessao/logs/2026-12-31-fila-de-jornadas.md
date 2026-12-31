---
status: ativo
data: 2026-12-31
resumo: "Fila que reparte as jornadas do Maestro entre os aparelhos de um Mac (DEC-2381)"
pedido: 98-prompt/2026-12-31-fila-de-jornadas.md
---

# 2026-12-31: fila de jornadas entre os aparelhos

- `fila_de_jornadas.py`: uma jornada por aparelho, a mais longa primeiro, pelo tempo medido no Mac ou, sem medida, pelos passos. Roda cada uma pelo `auditoria_dev.py testes`, com `--destino` próprio, e junta o resultado no do módulo.
- Fica fora de `codigo/e2e-mobile`, então nenhuma jornada vence.
- Provado na nuvem com o `rodar.sh` real e `maestro` e `adb` falsos no Android: dois aparelhos ao mesmo tempo, uma falha e a parada sem processo órfão. **Não rodou em aparelho real.**
- **Falta:** repartir entre os dois Macs, que segue com o coordenador, e usar a fila no `rodada-completa.sh`, que fica em `codigo/e2e-mobile`.
