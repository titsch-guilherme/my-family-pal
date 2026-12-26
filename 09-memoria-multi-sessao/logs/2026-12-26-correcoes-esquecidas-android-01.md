---
status: ativo
resumo: Android aplica o idioma escolhido antes de a conta responder e não reabre o link do convite (DIV-1619 e DIV-1620)
---
# 2026-12-26: Correções do Android que só estavam na máquina de E2E (módulo 01)

- Pedido: levar à main as correções que existiam só na branch local `local/e2e-iphone` da MMB (prompt em `98-prompt/2026-12-26-001-correcoes-esquecidas-android.md`, no PR do módulo 01).
- **DIV-1619:** o idioma escolhido vale na hora, mesmo antes de o serviço responder. O teste novo falha na main sem a correção.
- **DIV-1620:** a tela recriada (idioma, giro) não abre de novo o link já aberto.
- **O que falta:** repetir a jornada 01/07 no aparelho.
