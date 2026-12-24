---
id: RN-ONB-REGISTRO
status: aprovado
deriva_de: [01-requisitos-funcionais/09-onboarding/capacidades/registro-no-aparelho]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-24
---

# regras-de-negocio

## Regras

| ID | Regra | Origem | Requisitos |
|---|---|---|---|
| RN-ONB-REGISTRO-001 | O registro é do **aparelho** (no web, do navegador), não da pessoa. Guarda, para cada módulo, a maior revisão vista, e mais nada: sem usuário, família, data ou contagem. Não vai para o servidor nem para telemetria. (decidido em 2026-12-24, ONB-P-03) | pedido de 2026-12-24 (`DEC-1371`) | RF-ONB-REGISTRO-001 |
| RN-ONB-REGISTRO-002 | Um módulo fica **visto** quando a pessoa sai da página dele para a seguinte ou termina. "Pular" marca como vistos todos os que estavam pendentes naquela abertura. Voltar uma página não desfaz. (decidido em 2026-12-24, ONB-P-02) | `DEC-1372` | RF-ONB-REGISTRO-001, RF-ONB-REGISTRO-003 |
| RN-ONB-REGISTRO-003 | Sair da conta, trocar de família ou excluir a conta **não** apaga o registro: é uma preferência do aparelho (ADR-0038, item 3). | ADR-0038 | RF-ONB-REGISTRO-001 |
| RN-ONB-REGISTRO-004 | O registro some com o app. Ele fica fora do backup do aparelho e não é guardado onde sobreviva à desinstalação, como o Keychain. (decidido em 2026-12-24, ONB-P-08) | pedido de 2026-12-24 (`DEC-1371`) | RF-ONB-REGISTRO-002 |
| RN-ONB-REGISTRO-005 | Android, iPhone e cada navegador têm registros separados. Um não muda o outro. | pedido de 2026-12-24 (`DEC-1371`) | RF-ONB-REGISTRO-002 |
| RN-ONB-REGISTRO-006 | Quem interrompe continua na primeira página pendente, sem as boas-vindas se já houver algum módulo visto. Os módulos que faltaram aparecem com a etiqueta "Novo", porque o registro guarda só os vistos. | `DEC-1372`, `DEC-1375` | RF-ONB-REGISTRO-003 |
| RN-ONB-REGISTRO-007 | Uma versão mais antiga do app nunca diminui a revisão gravada. Módulo que o app não conhece fica no registro sem efeito. | — | RF-ONB-REGISTRO-001 |
