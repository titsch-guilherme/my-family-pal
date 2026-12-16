---
id: CAP-APP-TELA
status: proposto
deriva_de: [01-requisitos-funcionais/00-compartilhado, 08-governanca/backlog/revisoes/2026-12-16-primeira-rodada-de-feedbacks, 02-requisitos-nao-funcionais/01-sistema/usabilidade-e-acessibilidade]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-16
---

# teclado-e-folhas

## Resumo

Duas coisas que toda tela do app precisa fazer igual: com o **teclado aberto**, o campo em edição e o botão principal continuam visíveis; e toda **folha** (a tela que sobe de baixo) fecha ao ser arrastada e sobe com o teclado. Hoje cada tela resolve do seu jeito, e os feedbacks mostram onde falha: o teclado cobre o campo da série no treino (`FB-EXE-05`), a folha não fecha ao arrastar no Android (`FB-PLT-01`), e a folha e o botão principal ficam atrás do teclado (`FB-PLT-02`). O responsável decidiu tratar de forma global e, no Android, usar a folha do Google sem as mudanças que pioram o arrastar (`DEC-528`).

## Atores

Membro adulto e dependente com conta vinculada.

## Requisitos

| ID | Título | Origem | Status |
|---|---|---|---|
| RF-APP-TELA-001 | Teclado aberto: campo e ação principal visíveis | `FB-EXE-05`, `FB-PLT-02`; `DEC-528`; `RNF-USAB-013` | proposto |
| RF-APP-TELA-002 | Folha que fecha ao arrastar e acompanha o teclado | `FB-PLT-01`, `FB-PLT-02`; `DEC-528`; `RNF-USAB-013` | proposto |

## Documentos

- [Histórias de usuário](historias-de-usuario/README.md)
- [Regras de negócio](regras-de-negocio/README.md)
- [Fluxos](fluxos/README.md)
- [Uso via assistente](uso-via-assistente/README.md)

## Onde se aplica

Toda tela com campo de texto ou número, e toda folha, de todos os módulos. A correção é feita nos componentes compartilhados ([Sheet](../../../../05-design/design-system/componentes/3-aprovado/Sheet/README.md) e [ActionDock](../../../../05-design/design-system/componentes/3-aprovado/ActionDock/README.md)), e as telas que têm solução própria passam a usá-los. O descanso em uma linha durante a digitação (`APP-P-11`) é desenhado aqui e entra no componente RestTimer pelo módulo 03, que já o está revendo.

## Relações

- RNF: `RNF-USAB-013`, `RNF-USAB-005`, `RNF-USAB-006`.
- Design: tela [TecladoEFolhas](../../../../05-design/telas/2-em-revisao/compartilhado/TecladoEFolhas/README.md).
- Navegação: a barra inferior continua escondida com o teclado aberto (`RN-APP-NAV-006`).
- Validação: `06-qualidade/validacoes/00-compartilhado/teclado-e-folhas/`.
