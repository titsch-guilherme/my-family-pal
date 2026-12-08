---
id: DS-COMP-BADGE
status: aprovado
deriva_de: [05-design/design-system/README, 05-design/_arquivo/backup-claude-artifacts/design-system/components/Badge]
afeta: [app-android, app-ios, web-app, web-admin-app]
atualizado: 2026-12-08
aprovado_em: 2026-12-08
---

# Badge

Selo de **estado** ("Ativo", "Pendente", "Falhou", "Dependente", "Rascunho") ou de **módulo** ("Alimentação", "Saúde", "Assistente"), com texto sempre visível. Não é interativo: se precisa de toque, é um [Chip](../../2-em-revisao/Chip/README.md).

Prévia: [`preview.html`](preview.html) (claro e escuro lado a lado). Classes em [`../../mfp-components.css`](../../mfp-components.css).

## Anatomia

```
( [ícone 14 px opcional] Palavra do estado )
  └ padding 4×10 px, radius-md, DM Sans 700 12 px
```

1. **Contêiner:** par `-bg` do papel; `radius-md` (estado) ou `radius-lg` (módulo `--lg`).
2. **Ícone opcional:** 14 px, reforça o estado (check, alerta).
3. **Texto:** uma ou duas palavras, sem pontuação; é ele que diz o estado.

## Variantes

| Variante | Classe | Uso | Tokens |
|---|---|---|---|
| Neutro | `mfp-badge` | Rascunho, contagens, "Em breve" | `bg-subtle`, `text-secondary` |
| Sucesso | `mfp-badge--success` | Ativo, Aceito, Meta atendida | `success-bg`, `success-fg` |
| Atenção | `mfp-badge--warning` | Pendente, aguardando. **Único uso do latão** | `warning-bg`, `warning-fg` |
| Erro | `mfp-badge--danger` | Falhou, Convite expirado | `danger-bg`, `danger-fg` |
| Informação | `mfp-badge--info` | Dependente, Gerenciada por você | `info-bg`, `info-fg` |
| Módulo | `mfp-badge--module-alimentacao`, `--module-saude`, `--module-assistente` | Identificar o módulo de um item (resultado do assistente, busca global) | `module-*-bg`, `module-*-fg` |
| Grande | `mfp-badge--lg` | Selos de módulo em cabeçalhos e na prévia | `radius-lg`, 14 px |

Mapa dos estados de membro (protótipo 1): Ativo/Ativa → sucesso; Pendente → atenção; Dependente → informação; Convite expirado → erro.

## Estados

| Estado | Como aparece | Web |
|---|---|---|
| Padrão | Par de cores da variante | — |
| Hover / Pressionado / Foco | Não se aplicam: o selo não é interativo. O alvo é a linha ou o cartão que o contém | — |
| Desativado | Não se aplica. Item desativado leva o selo neutro com a palavra certa ("Arquivado") | — |
| Carregando | Não se aplica. Enquanto o estado não chegou, não mostre selo (evita "piscar" de Pendente para Ativo) | — |
| Erro | É a variante `--danger`, sempre com a palavra do problema | — |

## Tokens usados

`success-*`, `warning-*`, `danger-*`, `info-*`, `module-alimentacao-*`, `module-saude-*`, `module-assistente-*`, `bg-subtle`, `text-secondary`, `radius-md`, `radius-lg`, `space-1`.

## Acessibilidade

- Contraste do texto (claro / escuro): sucesso 7,08 / 8,77; atenção 6,73 / 10,14; erro 7,51 / 11,49; informação 7,90 / 8,70; neutro 6,02 / 5,09; Alimentação 8,41 / 8,77; Saúde 7,90 / 8,70; Assistente 6,48 / 9,14. Todos acima de 4,5:1.
- A cor nunca é o único sinal: o texto diz o estado. Ícone é reforço, nunca substituto.
- O texto do selo entra no rótulo acessível da linha ("Pedro, convite pendente").
- Não trunque: se não couber, quebre a linha do item, não o selo.

## Tema escuro e telas grandes

- No escuro os pares invertem para fundo `*-900` e texto `*-200`/`*-100`; a separação do fundo vem do texto claro, não de borda.
- Em telas grandes o selo continua do mesmo tamanho; em tabelas do web-admin ele fica na própria coluna "Estado".
- Com fonte grande (Dynamic Type/escala 200 %), o selo pode ir para uma linha abaixo do título do item.

## Mapeamento por plataforma

| Variante | Jetpack Compose (Material 3) | SwiftUI (iOS 26) | React (web) |
|---|---|---|---|
| Estado | `Surface(color = MfpColors.successBg, shape = RoundedCornerShape(12.dp)) { Text("Ativo", color = MfpColors.successFg, style = MfpType.caption.bold) }` (não use `Badge` do M3, que é contador) | `Text("Ativo").font(.caption.bold()).padding(.horizontal, 10).padding(.vertical, 4).background(.mfpSuccessBg, in: .rect(cornerRadius: 12)).foregroundStyle(.mfpSuccessFg)` em um `MfpBadge` | `<Badge tone="success">Ativo</Badge>` → `span.mfp-badge.mfp-badge--success` |
| Módulo | Mesmo composable com `module-*` | `MfpBadge(.module(.alimentacao))` | `tone="module-alimentacao"` |
| Contador na navegação | `BadgedBox { Badge { Text("3") } }` com `danger-*` | `.badge(3)` no `Tab` | `mfp-tab-bar__badge` (ver [TabBar](../TabBar/README.md)) |
