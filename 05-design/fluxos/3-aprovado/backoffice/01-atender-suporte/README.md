---
id: FLUXO-BKO-01
status: aprovado
modulo: backoffice
telas: [backoffice/Busca, backoffice/FichaFamilia, backoffice/FichaUsuario, backoffice/Trilha]
deriva_de: [01-requisitos-funcionais/05-backoffice, 05-design/telas/backoffice.md]
afeta: [web-admin-app]
atualizado: 2026-12-13
aprovado_em: 2026-12-13
---

# Fluxo 01. Atender um pedido de suporte

| | |
|---|---|
| Módulo | Backoffice |
| Telas | [Busca](../../../../telas/3-aprovado/backoffice/Busca/README.md) (`vazio`, `resultados`, `semResultados`), [FichaFamilia](../../../../telas/3-aprovado/backoffice/FichaFamilia/README.md) (`ficha`, `membro`, `revelar`, `revelado`, `promover`, `promovida`, `remover`, `bloquearFamilia`, `bloqueada`), [FichaUsuario](../../../../telas/3-aprovado/backoffice/FichaUsuario/README.md) (`ficha`, `confirmarBloqueio`, `bloqueado`, `excluir`), [Trilha](../../../../telas/3-aprovado/backoffice/Trilha/README.md) (`filtrada`) |
| Requisitos | RF-BKO-VISAO-001 a -006; RF-BKO-ACAO-001 a -009; RF-BKO-ACESSO-004; RF-BKO-AUDIT-001 |

```
Bia (Suporte) recebe o caso 4821: "a meta de proteína da Marina está errada"
 > Busca  [`vazio`] ── digita "guilherme" ──▶ [`resultados`] (cada busca entra na trilha)
     └─ nada ──▶ [`semResultados`]
 > Família de Guilherme  [FichaFamilia `ficha`] membros, uso do assistente, linha do tempo
     ├─ seleciona Marina ──▶ [`membro`] cardápio e receitas visíveis; saúde "Oculto"
     │     └─ "Revelar dados sensíveis" ──▶ [`revelar`] motivo ──▶ [`revelado`] por 30 min
     ├─ "Tornar Marina administradora" ──▶ [`promover`] motivo ──▶ [`promovida`] Snackbar com Desfazer (10 s)
     ├─ "Remover Marina da família" ──▶ [`remover`] perigo + passkey (Entrar `reautenticar`)
     └─ "Bloquear família" ──▶ [`bloquearFamilia`] ──▶ [`bloqueada`] faixa + Desfazer
 > Marina  [FichaUsuario `ficha`] conta, sessões, linha do tempo
     ├─ "Bloquear" ──▶ [`confirmarBloqueio`] ──▶ [`bloqueado`]
     └─ "Excluir conta" (pedido do titular) ──▶ [`excluir`] perigo + passkey
 > Trilha  [`filtrada`] o que Bia fez no caso, com canal e motivo
```

## Mesmo caminho pela API e pelo MCP

Cada passo deste fluxo tem a operação equivalente na API de gestão e a ferramenta equivalente no MCP (RF-BKO-API-*, RF-BKO-MCP-002). Pelo MCP, o que muda dados passa pela confirmação em duas etapas (RF-BKO-MCP-004) e o motivo é pedido na chamada.

## Critério para aprovar

Todas as telas em `3-aprovado`.
