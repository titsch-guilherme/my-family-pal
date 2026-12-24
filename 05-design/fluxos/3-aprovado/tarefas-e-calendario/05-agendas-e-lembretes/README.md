---
id: FLUXO-TAR-05
status: aprovado
modulo: tarefas-e-calendario
telas: [tarefas-e-calendario/Calendario, tarefas-e-calendario/AgendasConectadas, tarefas-e-calendario/Lembretes]
deriva_de: [01-requisitos-funcionais/08-tarefas-e-calendario, 05-design/telas/tarefas-e-calendario.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-24
aprovado_em: 2026-12-24
---

# Fluxo 05. Conectar agendas e receber lembretes

Google, link, reconectar, desconectar e lembretes no aparelho.

| | |
|---|---|
| Módulo | Tarefas e calendário |
| Telas | [Calendario](../../../../telas/3-aprovado/tarefas-e-calendario/Calendario/README.md) (`menu`, `conexaoComProblema`, `atualizado`), [AgendasConectadas](../../../../telas/3-aprovado/tarefas-e-calendario/AgendasConectadas/README.md) (`lista`, `vazia`, `escolherOrigem`, `google`, `googleCancelado`, `escolher`, `agenda`, `link`, `linkIcloud`, `linkOutlook`, `problema`, `linkParado`, `desconectar`, `desconectada`), [Lembretes](../../../../telas/3-aprovado/tarefas-e-calendario/Lembretes/README.md) (`oferta`, `ligados`, `negado`, `preferencias`, `notificacaoTarefa`, `notificacaoEvento`) |
| Requisitos | FL-TAR-AGENDA-01, FL-TAR-AGENDA-02, FL-TAR-AGENDA-03, FL-TAR-LEMBRETE-01, FL-TAR-LEMBRETE-02 |

```
[Calendario `menu`] "Agendas conectadas" ──▶ [AgendasConectadas `lista`] (ou `vazia`)
   └─ "Conectar agenda" ──▶ [`escolherOrigem`]
          ├─ Google ──▶ [`google`] o que será lido ──▶ (tela do Google) ──▶ [`escolher`] tudo desligado ──▶ `lista`
          │                                                 └─ cancelou ──▶ [`googleCancelado`]
          └─ iCloud | Outlook | outro link ──▶ [`linkIcloud`] | [`linkOutlook`] | [`link`] ──▶ `lista`
   toca numa agenda ──▶ [`agenda`] dono, nome, tudo ou só ocupado
   conexão caiu ──▶ [Calendario `conexaoComProblema`] ──▶ [`problema`] "Reconectar" | link [`linkParado`]
   "Desconectar conta" ──▶ [`desconectar`] ──▶ [`desconectada`]

Lembretes
   salva a primeira tarefa com hora ou evento com lembrete ──▶ [Lembretes `oferta`] ──▶ (pedido do sistema)
          ├─ permitiu ──▶ [`ligados`] ──▶ na hora: [`notificacaoTarefa`] | [`notificacaoEvento`] ──▶ abre o item
          └─ negou ──▶ [`negado`] "Abrir ajustes"
   "Mais opções" ──▶ [`preferencias`]
```

## Desvios e erros

- Faltou a permissão de leitura no Google: `googleSemPermissao`.
- Link que não é de agenda ou endereço não permitido: `linkInvalido`, `linkRecusado`.
- O item do lembrete não existe mais: quadro ou calendário em `naoExiste`.
- No navegador não há notificação: `web`.

## Telas grandes

As telas mantêm a largura de leitura em todos os tamanhos.

## Critério para aprovar

Todas as telas acima em `3-aprovado`.
