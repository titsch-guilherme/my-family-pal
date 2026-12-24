---
status: ativo
---
# 2026-12-24: Assistente visível no web-app de dev

- Pedido: habilitar o módulo do assistente ([prompt](../../98-prompt/2026-12-24-004-habilitar-assistente-em-dev.md)). Lido como dev; prod e apps nativos não mudam.
- **`envs/dev.ts`:** `assistant` sai de `webApp.hiddenModules` (`DEC-1651`).
- **Jornadas web 00/01, 01/04 e 07/01:** ainda esperam o Assistente escondido. Mudam num PR próprio, depois do deploy em dev.
- **Fica a fazer:** a AWS liberar o Bedrock em `mfp-dev`; até lá, toda mensagem recebe o aviso de indisponível. DIV-1531, DIV-1535 e as jornadas do 04 seguem abertas.
