---
id: FLUXO-BKO-02
status: aprovado
modulo: backoffice
telas: [backoffice/Catalogo, backoffice/Lotes]
deriva_de: [01-requisitos-funcionais/05-backoffice, 05-design/telas/backoffice.md]
afeta: [web-admin-app]
atualizado: 2026-12-24
aprovado_em: 2026-12-13
---

# Fluxo 02. Corrigir o catálogo em lote

| | |
|---|---|
| Módulo | Backoffice |
| Telas | [Catalogo](../../../../telas/3-aprovado/backoffice/Catalogo/README.md) (`lista`, `editar`, `salvo`, `desativar`, `sugestoes`, `recusar`), [Lotes](../../../../telas/3-aprovado/backoffice/Lotes/README.md) (`lista`, `enviar`, `validando`, `recusado`, `previa`, `vencida`, `aplicando`, `parado`, `aplicado`, `desfazer`) |
| Requisitos | RF-BKO-CATBASE-001 a -008 |

```
Caio (Curador) revisa os nutrientes pela tabela TACO
 > Catálogo  [`lista`] busca "arroz" ──▶ item ──▶ "Corrigir" [`editar`] ──▶ [`salvo`] versão 5, Desfazer
     └─ "Sugestões das famílias" [`sugestoes`] ──▶ Aprovar no catálogo | Juntar com item | Recusar
 > "Enviar lote" ──▶ Lotes [`enviar`] modelo, arquivo (CSV ou JSON Lines, até 10.000 linhas), motivo
     ├─ arquivo grande demais ou fora do modelo ──▶ [`recusado`] ──▶ "Enviar outro arquivo"
     ──▶ [`validando`] ──▶ [`previa`] linhas, novas, atualizações, sem mudança, com erro; antes e depois
            ├─ prévia com mais de 24 horas ──▶ [`vencida`] ──▶ "Gerar de novo"
            ├─ "Voltar aos lotes" ──▶ [`lista`]
            └─ "Aplicar 1.198 linhas válidas" ──▶ [`aplicando`] ──▶ [`aplicado`] (desfazer até 30 dias)
                  ├─ sem avanço por 3 minutos ──▶ [`parado`] ──▶ "Continuar a aplicação" ──▶ [`aplicando`]
                  └─ "Desfazer lote" ──▶ [`desfazer`] motivo ──▶ lote inverso com prévia
```

## Mesmo caminho pela API e pelo MCP

Cada passo deste fluxo tem a operação equivalente na API de gestão e a ferramenta equivalente no MCP (RF-BKO-API-*, RF-BKO-MCP-002). Pelo MCP, o que muda dados passa pela confirmação em duas etapas (RF-BKO-MCP-004) e o motivo é pedido na chamada.

## Critério para aprovar

Todas as telas em `3-aprovado`.
