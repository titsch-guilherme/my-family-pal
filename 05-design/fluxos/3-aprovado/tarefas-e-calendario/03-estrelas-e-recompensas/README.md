---
id: FLUXO-TAR-03
status: aprovado
modulo: tarefas-e-calendario
telas: [tarefas-e-calendario/QuadroTarefas, tarefas-e-calendario/Estrelas, tarefas-e-calendario/Recompensas]
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario, 05-design/telas/tarefas-e-calendario.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-24
aprovado_em: 2026-12-24
---

# Fluxo 03. Estrelas e recompensas

Ganhar, pedir, aceitar e resgatar.

| | |
|---|---|
| Módulo | Tarefas e calendário |
| Telas | [QuadroTarefas](../../../../telas/3-aprovado/tarefas-e-calendario/QuadroTarefas/README.md) (`pedido`, `menu`), [Estrelas](../../../../telas/3-aprovado/tarefas-e-calendario/Estrelas/README.md) (`saldo`, `reservadas`, `ajustar`, `ajustado`, `dependente`), [Recompensas](../../../../telas/3-aprovado/tarefas-e-calendario/Recompensas/README.md) (`lista`, `nova`, `resgatar`, `resgatada`, `pedidos`, `aceito`, `recusado`, `dependente`, `pedir`, `aguardando`, `naoAceito`) |
| Requisitos | FL-TAR-ESTRELA-01, FL-TAR-ESTRELA-02, FL-TAR-ESTRELA-03, FL-TAR-ESTRELA-04 |

```
Adulto
 [QuadroTarefas `menu`] "Estrelas" ──▶ [Estrelas `saldo`] um membro por vez
      ├─ "Ajustar" ──▶ [`ajustar`] dar ou tirar, com motivo ──▶ [`ajustado`]
      └─ "Ver recompensas" ──▶ [Recompensas `lista`]
             ├─ "Nova recompensa" ──▶ [`nova`]
             └─ "Resgatar" ──▶ [`resgatar`] ──▶ [`resgatada`]

Dependente com conta (Theo)
 [Estrelas `dependente`] ──▶ [Recompensas `dependente`] "Pedir" ──▶ [`pedir`] ──▶ [`aguardando`] estrelas reservadas
                                                                            │
 Adulto: [QuadroTarefas `pedido`] "Ver pedido" ──▶ [Recompensas `pedidos`] ◀┘
      ├─ "Aceitar" ──▶ [`aceito`]
      └─ "Recusar" ──▶ [`recusado`] estrelas voltam ──▶ Theo vê [`naoAceito`]
```

## Desvios e erros

- O saldo mudou em outro aparelho: `saldoMudou`, sem descontar nada.
- Tarefa desmarcada depois do resgate: o saldo pode ficar negativo (`negativo`) e o resgate continua valendo.
- Ajuste sem motivo: `ajustarErro`.

## Telas grandes

As recompensas ficam em duas colunas a partir de `medium`.

## Critério para aprovar

Todas as telas acima em `3-aprovado`.
