---
id: FLUXO-BKO-03
status: aprovado
modulo: backoffice
telas: [backoffice/UsoDoAssistente, backoffice/FichaFamilia]
deriva_de: [01-requisitos-funcionais/05-backoffice, 05-design/telas/backoffice.md]
afeta: [web-admin-app]
atualizado: 2026-12-24
aprovado_em: 2026-12-13
---

# Fluxo 03. Calibrar o uso do assistente

| | |
|---|---|
| Módulo | Backoffice |
| Telas | [UsoDoAssistente](../../../../telas/3-aprovado/backoffice/UsoDoAssistente/README.md) (`painel`, `config`, `impacto`, `impactoSobe`, `impactoLimite`, `salvo`, `familias`), [FichaFamilia](../../../../telas/3-aprovado/backoffice/FichaFamilia/README.md) (`excecaoTeto`, `comExcecao`) |
| Requisitos | RF-BKO-USOIA-001 a -006 |

```
Rafa (Administrador da plataforma) revê o custo do mês
 > Uso do assistente  [`painel`] custo do mês, média por família contra a meta de USD 1,00, faixas de uso, cortes por limite
     ├─ "Teto e limites" [`config`] teto padrão (USD 0,50 a 20,00) e os seis limites por pedido
     │     ├─ Salvar ──▶ prévia: [`impacto`] famílias que ficam sem o assistente · [`impactoSobe`] que voltam · [`impactoLimite`] cortes em 7 dias
     │     │     └─ Confirmar (passkey) ──▶ [`salvo`]
     │     └─ Histórico: "Voltar a {valor}" preenche o campo ──▶ mesmo caminho
     └─ "Por família" [`familias`] exceções ativas ──▶ família
 > Família de Guilherme  [FichaFamilia] "Definir exceção de teto" ──▶ [`excecaoTeto`] valor, até, motivo (passkey) ──▶ [`comExcecao`]
```

## Mesmo caminho pela API e pelo MCP

Cada passo deste fluxo tem a operação equivalente na API de gestão e a ferramenta equivalente no MCP (RF-BKO-API-*, RF-BKO-MCP-002). Pelo MCP, o que muda dados passa pela confirmação em duas etapas (RF-BKO-MCP-004) e o motivo é pedido na chamada.

## Critério para aprovar

Todas as telas em `3-aprovado`.
