---
id: DS-COMP-EMPTYSTATE
status: aprovado
deriva_de: [05-design/design-system/README, 05-design/prototipos/1-auth-e-convite, 05-design/prototipos/0-prototipo-inicial]
afeta: [app-android, app-ios, web-app, web-admin-app]
atualizado: 2026-12-07
aprovado_em: 2026-12-07   # revisão do responsável (iteração 07)
---

# EmptyState

Ocupa o lugar do conteúdo quando **não há nada para mostrar** (lista vazia, primeiro uso) ou quando **a tela inteira não pode ser usada** (convite expirado ou já usado). Sempre diz por que está vazio e qual é o próximo passo.

Prévia: [`preview.html`](preview.html) (claro e escuro lado a lado). Classes em [`../mfp-components.css`](../mfp-components.css).

## Anatomia

```
        ( ilustração 96 px )
     Título em Fraunces (h3)
  Uma ou duas frases: por que está vazio
  e o que acontece quando houver conteúdo.
     [ ação principal ]  [ ação de apoio ]
```

1. **Ilustração:** círculo de 96 px com ícone de 40 px. Usa o par do módulo (`module-*-bg/fg`) ou `bg-subtle`/`text-secondary` quando neutro. Decorativa (`aria-hidden`).
2. **Título:** `h3` (Fraunces 600, 20 px). Afirmação curta: "Nenhuma receita ainda".
3. **Corpo:** 15 px, `text-secondary`, no máximo duas frases.
4. **Ações:** até duas, empilhadas, largura máxima 320 px. A principal pode ser o único primário (abeto) da vista.

## Variantes

| Variante | Classe da ilustração | Uso | Exemplo |
|---|---|---|---|
| Lista vazia de módulo | `mfp-empty-state__illustration--alimentacao` / `--saude` | Primeiro acesso a um catálogo ou lista | "Nenhuma receita ainda" → "Nova receita" + "Pedir ao assistente" |
| Primeiro uso do assistente | `--assistente` | Conversa nova; ações viram chips de sugestão (`mfp-chip--suggestion`) | "O que posso fazer pela família hoje?" |
| Neutra / erro de tela | sem modificador | Estado em que a tela não pode ser usada (convite expirado ou usado, sem permissão, item removido) | "Este convite não está mais disponível" → "Ir para o início do app" |
| Busca sem resultado | sem modificador | Filtro ou busca sem itens; a ação limpa o filtro | "Nenhuma receita com 'peixe'" → "Limpar busca" |

## Estados

| Estado | Como aparece | Web |
|---|---|---|
| Padrão | Ilustração, título, corpo e ações | — |
| Hover / pressionado / foco | Não se aplicam ao bloco; valem os estados das ações (Button, Chip) | — |
| Desativado | Não se aplica. Se a pessoa não tem permissão para a ação, retire o botão e diga quem pode fazer | — |
| Carregando | **Nunca** mostre EmptyState enquanto carrega: use [ProgressBar](../ProgressBar/README.md) indeterminado ou esqueleto. Só exiba depois que a resposta confirmar a lista vazia | — |
| Erro | Variante neutra com texto de erro e ação de saída. Falhas de rede recuperáveis usam [Banner](../Banner/README.md) `--danger` com "Tentar de novo", não EmptyState | `role="alert"` se aparecer após uma ação |

## Tokens usados

`module-alimentacao-*`, `module-saude-*`, `module-assistente-*`, `bg-subtle`, `text-secondary`, `typography.h3`, `space-3`, `space-6`, `space-8`, `radius-full`.

## Acessibilidade

- Ilustração decorativa; o título é um cabeçalho real (`h2`/`h3` conforme a hierarquia da tela) e o bloco é rotulado por ele (`aria-labelledby`).
- Pares de módulo: Alimentação 8,41 (claro) / 8,77 (escuro); Assistente 6,48 / 9,14 (tabela do [README do design system](../../README.md)). Corpo `text-secondary` sobre `bg-app`: 6,59 / 6,88.
- Mensagem orientada à ação, sem culpar a pessoa ("Ele expirou ou já foi usado", não "Link inválido").

## Tema escuro e telas grandes

- No escuro a ilustração usa os tons 800/900 do módulo; nada de branco puro em ilustrações.
- Em `medium`+ o bloco fica centrado no painel a que pertence (máximo 400 px). No layout lista-detalhe, o painel de detalhe sem seleção mostra um EmptyState neutro ("Escolha um membro para ver o perfil").
- Na postura de mesa (foldable meia-dobra, dobradiça horizontal), o EmptyState fica na metade de cima e as ações na metade de baixo.

## Mapeamento por plataforma

| Parte | Jetpack Compose (Material 3) | SwiftUI (iOS 26) | React (web) |
|---|---|---|---|
| Bloco | `Column(horizontalAlignment = CenterHorizontally)` próprio (`MfpEmptyState`) | `ContentUnavailableView { Label(...) } description: { Text(...) } actions: { ... }` com cores da marca | `<EmptyState icon title description actions>` → `<section class="mfp-empty-state">` |
| Ilustração | `Box(Modifier.size(96.dp).background(MfpColors.moduleAlimentacaoBg, CircleShape))` + `Icon` | `Image(...)` em `Circle().fill(.mfpModuleAlimentacaoBg)` | `.mfp-empty-state__illustration--alimentacao` |
| Busca sem resultado | Mesmo componente | `ContentUnavailableView.search(text:)` | `variant="search"` |
| Ações | [Button](../Button/README.md) / `SuggestionChip` | `Button` / chips próprios | `<Button>` / `<Chip variant="suggestion">` |
