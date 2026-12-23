---
status: ativo
---
# 2026-12-23: Portão de código e a suíte do teclado

- Origem: PR 415 (serviço do assistente). O portão de código bloqueou com 39 itens de telas do web, que o PR não muda.
- Causa: a suíte `web-app/teclado` do `00-compartilhado` declarava `pasta: "codigo"`. O portão usa a pasta da suíte para saber que componente o PR muda, então qualquer arquivo em `codigo/` contava como mudança do `web-app`.
- Correção: a suíte roda em `codigo/apps/web-app`, e `fontes` diz o que envelhece o resultado (`web-app`, `ui-web` e `web-navigation`). Um teste novo da ferramenta recusa suíte numa pasta que contenha outro componente.
- Efeito a saber: mudança só em `codigo/contratos` ou em outro pacote compartilhado deixa de contar como mudança do `web-app` no portão; ela só contava por causa desta suíte.
- Depois (revisão do PR 417, achado 1): `web-networking`, `web-runtime`, `web-config`, `web-telemetry` e `web-consent` ganharam suíte no `00-compartilhado`, como `web-app`. Mudança neles volta a contar como web, agora com os testes do próprio pacote.
