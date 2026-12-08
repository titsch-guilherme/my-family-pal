---
id: DS-COMP-AVATAR
status: aprovado
deriva_de: [05-design/design-system/README, 05-design/prototipos/1-auth-e-convite]
afeta: [app-android, app-ios, web-app, web-admin-app]
atualizado: 2026-12-07
aprovado_em: 2026-12-07   # revisão do responsável (iteração 07)
---

# Avatar

Representa um membro da família: **foto** (quando a conta Google tem foto e o membro permitiu) ou **inicial** sobre um dos quatro tons da paleta. Aparece em linhas de membro, porções do cardápio, cobertura de metas, confirmações do assistente e na pilha da tela de introdução.

Prévia: [`preview.html`](preview.html) (claro e escuro lado a lado). Classes em [`../mfp-components.css`](../mfp-components.css).

## Anatomia

```
 ( G )   círculo radius-full; inicial em DM Sans 700 a 40 % do diâmetro
 ( foto ) ou foto recortada (object-fit: cover)
```

1. **Contêiner:** círculo com par `avatar-N-bg`/`avatar-N-fg`.
2. **Conteúdo:** uma inicial (maiúscula, primeira letra do nome exibido), foto ou ícone.
3. **Anel opcional** (`--ring`): destaca "você" ou o membro selecionado.

## Variantes

| Variante | Classe | Uso | Tokens |
|---|---|---|---|
| Tamanho sm (32) | `mfp-avatar--sm` | Porções no MealCard, ator na ConfirmCard, contexto do Composer (20–24 px por variável) | `size-avatar-sm` |
| Tamanho md (40) | padrão | Linhas de membro (ListItem) | `size-avatar-md` |
| Tamanho lg (56) | `mfp-avatar--lg` | Cabeçalho do perfil (Lia), pilha da introdução | `size-avatar-lg` |
| Tamanho xl (72) | `mfp-avatar--xl` | Tela Aceitar convite | `size-avatar-xl` |
| Tons 1–4 | `mfp-avatar--tone-1` sálvia, `--tone-2` porcelana, `--tone-3` nogueira, `--tone-4` abeto | Inicial sobre cor | `avatar-1..4-bg/fg` |
| Foto | `<img alt>` dentro de `.mfp-avatar` | Membro com foto | — |
| Sem perfil | `mfp-avatar--placeholder` com "?" | Convidado que ainda não aceitou; quem recebe o convite | `bg-subtle`, `text-secondary`, borda tracejada `border-control` |
| Anel | `mfp-avatar--ring` | "Você" na lista; membro em foco | `border-focus`, `bg-app` |
| Pilha | `mfp-avatar-stack` | Família inteira em pouco espaço (introdução, aceitar convite) | sobreposição de 22 %, aro `bg-app` (troque com `--mfp-avatar-stack-ring` sobre outra superfície) |

**Regra do tom:** o tom é **determinístico pelo id do membro** (por exemplo, `tone = (hash(memberId) mod 4) + 1`), igual em todas as plataformas e telas; não muda quando o nome muda. Nunca use rosé (acento), latão (atenção) ou cereja (erro) em avatar: no protótipo a Lia aparecia em amarelo, o que passa a ser proibido.

## Estados

| Estado | Como aparece | Web |
|---|---|---|
| Padrão | Inicial ou foto | — |
| Hover / Pressionado | Não se aplicam ao avatar; o alvo é a linha ou o botão que o contém (ex.: avatar do perfil na TopBar é um IconButton) | — |
| Foco | Anel do contêiner interativo; `--ring` não é anel de foco | — |
| Desativado | Não se aplica. Membro removido sai da lista | — |
| Carregando | Enquanto a foto carrega, mostre a inicial no tom do membro (nunca um círculo vazio) | — |
| Erro | Foto que falha volta para a inicial, sem aviso | — |

## Tokens usados

`avatar-1-bg` … `avatar-4-fg`, `size-avatar-sm|md|lg|xl`, `bg-subtle`, `text-secondary`, `border-control`, `border-focus`, `bg-app`, `radius-full`.

## Acessibilidade

- Inicial sobre o tom (claro e escuro, pares invertidos): sálvia 8,41:1, porcelana 8,91:1, nogueira 9,53:1, abeto 9,55:1.
- Avatar ao lado do nome escrito é decorativo: `aria-hidden="true"`. Avatar sozinho (pilha, porções) precisa de nome: `role="img"` + `aria-label`, ou o nome no rótulo do item.
- Foto com `alt` = nome do membro. Fotos de menores: siga a política de privacidade (ver `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`); o padrão é inicial.
- Nunca diferencie membros só pela cor: a inicial ou o nome sempre acompanha.

## Tema escuro e telas grandes

- No escuro os pares invertem (`*-800` de fundo, `*-100` na letra), sem perder contraste e sem "acender" na tela escura.
- Fotos não recebem filtro no escuro.
- Em telas grandes os tamanhos não crescem; o que muda é a densidade (mais membros visíveis na pilha antes do "+N").

## Mapeamento por plataforma

| Variante | Jetpack Compose (Material 3) | SwiftUI (iOS 26) | React (web) |
|---|---|---|---|
| Inicial | `Box(Modifier.size(40.dp).clip(CircleShape).background(MfpColors.avatarBg(tone)), contentAlignment = Center) { Text(inicial, color = MfpColors.avatarFg(tone), fontWeight = Bold) }` | `Text(inicial).font(.system(size: 16, weight: .bold)).frame(width: 40, height: 40).background(Color.mfpAvatarBg(tone), in: .circle).foregroundStyle(Color.mfpAvatarFg(tone))` | `<Avatar name memberId size>` → `span.mfp-avatar.mfp-avatar--tone-N` |
| Foto | `AsyncImage` (Coil) com `placeholder`/`error` = inicial | `AsyncImage(url:) { $0.resizable().scaledToFill() } placeholder: { inicial }.clipShape(.circle)` | `<img>` dentro de `.mfp-avatar`, `onError` volta para inicial |
| Pilha | `Row(horizontalArrangement = Arrangement.spacedBy((-9).dp))` com borda `bg-app` | `HStack(spacing: -9)` com `.overlay(Circle().stroke(Color.mfpBgApp, lineWidth: 3))` | `mfp-avatar-stack` |

A função de tom (`toneFor(memberId)`) deve ser uma só, documentada nos tokens gerados, para Android, iOS e web darem o mesmo resultado.
