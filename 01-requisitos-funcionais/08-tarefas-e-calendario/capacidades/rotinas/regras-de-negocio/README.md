---
id: RN-TAR-ROTINA
status: proposto
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario/capacidades/rotinas]
afeta: [app-android, app-ios, web-app, servico-tarefas-e-calendario, api-agente]
atualizado: 2026-12-24
---

# regras-de-negocio

## Regras

| ID | Regra | Origem | Requisitos |
|---|---|---|---|
| RN-TAR-ROTINA-001 | Uma rotina tem título (1 a 60 caracteres), ícone, descrição opcional (até 500), um ou mais membros, repetição, uma ou mais partes do dia e data de início (hoje, se ninguém mudar). O título, os membros e a parte do dia são obrigatórios. Rotina não pode ser livre. | pedido de 2026-12-24 | RF-TAR-ROTINA-001 |
| RN-TAR-ROTINA-002 | A repetição é **a cada N dias** (1 a 30) ou **a cada N semanas** (1 a 12) em dias da semana escolhidos, com fim opcional. | pedido de 2026-12-24 | RF-TAR-ROTINA-001 |
| RN-TAR-ROTINA-003 | Uma rotina em mais de uma parte do dia tem **uma marcação para cada parte**. | (decidido em 2026-12-24, TAR-P-02) | RF-TAR-ROTINA-001 |
| RN-TAR-ROTINA-004 | A rotina que não foi feita até o fim do dia **passa em branco**: não vira pendência, não passa para o dia seguinte e não se soma à próxima. Ela volta na próxima repetição, por fazer. | `DEC-1241` | RF-TAR-ROTINA-002 |
| RN-TAR-ROTINA-005 | O app nunca cobra uma rotina: sem marca de atraso, sem contagem de dias perdidos, sem aviso e sem lembrete, no dia ou depois. | `DEC-1241` | RF-TAR-ROTINA-002 |
| RN-TAR-ROTINA-006 | A rotina pode ser marcada até o fim do dia, mesmo depois que a parte dela passou. | derivado de `RN-TAR-ROTINA-004` | RF-TAR-ROTINA-002 |
| RN-TAR-ROTINA-007 | Numa rotina de vários membros, cada um tem a própria marcação. Tirar um membro vale a partir do dia escolhido e não apaga o que ele já fez. | pedido de 2026-12-24 | RF-TAR-ROTINA-003 |
| RN-TAR-ROTINA-008 | Sem ícone escolhido, a rotina recebe o ícone padrão. O ícone é decorativo: o leitor de tela lê só o título. | pedido de 2026-12-24 | RF-TAR-ROTINA-001 |

## Estados da ocorrência

| Estado | Significado | Vai para | Quando |
|---|---|---|---|
| Prevista | Por fazer no dia | Feita, Pulada, Em branco | marcada, pulada ou fim do dia |
| Feita | Marcada, com autor e hora | Prevista | desmarcada no dia |
| Pulada | Fora do total do dia | Prevista | pulo desfeito no dia |
| Em branco | O dia terminou sem marcar | Feita | corrigida em até 7 dias (`RN-TAR-QUADRO-011`) |

```mermaid
stateDiagram-v2
  [*] --> Prevista: começa o dia da repetição
  Prevista --> Feita: marcar
  Feita --> Prevista: desmarcar no dia
  Prevista --> Pulada: pular
  Pulada --> Prevista: desfazer no dia
  Prevista --> EmBranco: termina o dia
  EmBranco --> Feita: corrigir em até 7 dias
```

"Em branco" não aparece com esse nome para a família: num dia passado, a rotina só não tem a marca de feita.

## Mensagens ao usuário

| Situação | Texto (sugerido) |
|---|---|
| Ajuda no formulário | "Rotinas não acumulam. Se um dia passar em branco, ela volta na próxima vez." |
