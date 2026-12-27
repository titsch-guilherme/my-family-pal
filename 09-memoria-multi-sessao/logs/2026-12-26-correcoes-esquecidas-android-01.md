---
status: ativo
resumo: Android aplica o idioma escolhido antes de a conta responder e não reabre o link do convite (DIV-1619 e DIV-1620)
---
# 2026-12-26: Correções do Android que só estavam na máquina de E2E (módulo 01)

- Pedido: levar à main as correções que existiam só na branch local `local/e2e-iphone` da MMB (prompt em `98-prompt/2026-12-26-001-correcoes-esquecidas-android.md`, no PR do módulo 01).
- **DIV-1619:** o idioma escolhido vale na hora, mesmo antes de o serviço responder. O teste novo falha na main sem a correção.
- **DIV-1620:** a tela recriada (idioma, giro) não abre de novo o link já aberto.
- **Jornada 01/07:** passou em `0c733a7ea` no Android e no iPhone, contra dev, e de novo em `79ba9663d4`, depois do PR 890 (no iPhone, na segunda tentativa, por uma falha do teclado do simulador antes das telas do PR). Antes, em `0f4de4a1e`, falhou no iPhone porque cobrava em Objetivos o contrário do protótipo (DIV-2185); a jornada foi corrigida. Com ela, sete casos do `RF-IDF-MEMBRO-005` e do `RF-IDF-MEMBRO-011` passam a cobertos na matriz.
- **Exceção (DEC-2211):** 12 capturas de Preferências no Android ficam abaixo de 95%, porque as linhas "Som do fim do descanso" (PR 836) e "Padrões de treino" (PR 540) ainda não chegaram. O responsável aceitou. Quando os dois PRs entrarem, refazer as capturas e tirar a exceção.
