---
id: FLUXO-TAR-04
status: aprovado
modulo: tarefas-e-calendario
telas: [tarefas-e-calendario/Calendario, tarefas-e-calendario/FormularioEvento, tarefas-e-calendario/QuadroTarefas]
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario, 05-design/telas/tarefas-e-calendario.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-24
aprovado_em: 2026-12-24
---

# Fluxo 04. O calendário da família

Consultar, criar, editar e excluir um evento.

| | |
|---|---|
| Módulo | Tarefas e calendário |
| Telas | [Calendario](../../../../telas/3-aprovado/tarefas-e-calendario/Calendario/README.md) (`mes`, `mesDia`, `semana`, `agenda`, `detalhe`, `detalheRepete`, `detalheConectada`, `ocupado`, `excluir`, `excluirUnico`, `excluido`, `filtro`, `filtrado`, `camadas`, `busca`), [FormularioEvento](../../../../telas/3-aprovado/tarefas-e-calendario/FormularioEvento/README.md) (`novo`, `preenchido`, `repetir`, `conflito`, `lembretes`, `editar`, `alcance`), [QuadroTarefas](../../../../telas/3-aprovado/tarefas-e-calendario/QuadroTarefas/README.md) (`acoes`) |
| Requisitos | FL-TAR-CALENDARIO-01, FL-TAR-CALENDARIO-02 |

```
Calendário (destino da navegação)
 > [Calendario `mes`]  Agenda | Semana | Mês   (o app lembra o último modo)
   ├─ toca num dia ──▶ [`mesDia`]
   ├─ toca num evento da família ──▶ [`detalhe`] | [`detalheRepete`]
   │      ├─ "Editar" ──▶ [FormularioEvento `editar`] ── repete ──▶ [`alcance`]
   │      └─ "Excluir" ──▶ [`excluirUnico`] | repete [`excluir`] ──▶ [`excluido`]
   ├─ toca num evento de agenda conectada ──▶ [`detalheConectada`] | só ocupado [`ocupado`]  (sem editar)
   ├─ filtro ──▶ [`filtro`] membros, agendas e camadas ──▶ [`filtrado`] | [`camadas`]
   │      └─ toca numa tarefa da camada ──▶ [QuadroTarefas `acoes`]
   ├─ busca ──▶ [`busca`]
   └─ "Novo evento" ──▶ [FormularioEvento `novo`] ─▶ [`preenchido`]
          ├─ "Repetir" ──▶ [`repetir`]     "Lembrete" ──▶ [`lembretes`]
          └─ horário ocupado ──▶ [`conflito`] avisa e deixa salvar
```

## Desvios e erros

- Uma camada não carregou: `camadaFalhou`, com os eventos completos.
- Sem conexão: o período já carregado aparece (`semConexao`).
- Fim antes do início: `fimAntes`.
- Theo, com conta própria: vê os eventos dele e os da família toda, só leitura (`dependente`, `dependenteEvento`).

## Telas grandes

A partir de `expanded`, o mês mostra os títulos e o dia escolhido fica ao lado; a semana vira sete colunas.

## Critério para aprovar

Todas as telas acima em `3-aprovado`.
