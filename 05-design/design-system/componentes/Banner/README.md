---
id: DS-COMP-BANNER
status: aprovado
deriva_de: [05-design/design-system/README, 05-design/prototipos/1-auth-e-convite]
afeta: [app-android, app-ios, web-app, web-admin-app]
atualizado: 2026-12-07
aprovado_em: 2026-12-07   # revisão do responsável (iteração 07)
---

# Banner

Aviso em linha, **dentro do conteúdo**, que explica uma situação da tela e pode oferecer uma ação. Fica até a situação mudar (ou até a pessoa dispensar). Para confirmação passageira de algo que acabou de acontecer, use [Snackbar](../Snackbar/README.md); para bloquear a tela, [Sheet/Dialog](../Sheet/README.md).

Prévia: [`preview.html`](preview.html) (claro e escuro lado a lado). Classes em [`../mfp-components.css`](../mfp-components.css).

## Anatomia

```
[ícone]  Título curto (cor do tom)                    [x opcional]
         Texto que explica o que acontece e o que fazer.
         [ação opcional]
```

1. **Contêiner:** `radius-lg`, fundo `*-bg` do tom, borda de 1 px com 28 % da cor do tom (separa o aviso do fundo no tema escuro).
2. **Ícone:** 20 px, na cor `*-fg`. Obrigatório: a cor nunca é o único sinal.
3. **Título:** DM Sans 700, 15 px, em `*-fg`. **Corpo:** 14 px em `text-primary`.
4. **Ações (opcional):** até duas, com [Button](../Button/README.md) `--secondary --sm` ou `--text --sm`.
5. **Fechar (opcional):** [IconButton](../IconButton/README.md) com `aria-label="Fechar aviso"`; só para avisos que não bloqueiam nada.

## Variantes

| Tom | Classe | Uso | Tokens |
|---|---|---|---|
| Informação | `mfp-banner--info` | Explicar como algo funciona ("Convite pelo compartilhamento do celular") | `info-bg`, `info-fg` |
| Sucesso | `mfp-banner--success` | Resultado que muda o contexto da tela ("Perfil gerenciado por você") | `success-bg`, `success-fg` |
| Atenção | `mfp-banner--warning` | Algo incompleto que afeta o resultado ("Pedro ainda não tem metas de macros"). **Único uso do latão** | `warning-bg`, `warning-fg` |
| Erro | `mfp-banner--danger` | Falha ou estado inválido ("Este convite expirou"). **Cereja, nunca rosé** | `danger-bg`, `danger-fg` |

## Estados

| Estado | Como aparece | Web |
|---|---|---|
| Padrão | Cores do tom | — |
| Hover / pressionado | Não se aplica ao contêiner (não é clicável). Ações e botão fechar seguem os estados do Button/IconButton | — |
| Foco | Só nas ações e no fechar: anel `border-focus` | `:focus-visible` (`.is-focus` na prévia) |
| Desativado | Não se aplica. Se a ação não estiver disponível, retire-a | — |
| Carregando | Não se aplica ao Banner; a ação usa `aria-busy` do Button | — |
| Erro | É a variante `--danger` | `role="alert"` |

## Tokens usados

`info-*`, `success-*`, `warning-*`, `danger-*`, `text-primary`, `radius-lg`, `space-3`, `space-4`. A borda usa `color-mix()` com o `*-fg` do tom (sem token novo).

## Acessibilidade

- Título sobre fundo do tom (claro/escuro): informação 7,90/8,70; sucesso 8,74/8,78; atenção 6,73/10,14; erro 7,51/11,49. Corpo em `text-primary`: 14,40 a 15,16 (claro) e 13,69 a 14,95 (escuro).
- Banners que aparecem depois do carregamento usam `role="status"` (informação, sucesso, atenção) ou `role="alert"` (erro). Banners presentes desde o início não precisam de região viva.
- O texto diz o que aconteceu e o que fazer; não dependa do ícone ou da cor.
- O botão fechar tem área de toque de 44 px e rótulo acessível.

## Tema escuro e telas grandes

- No escuro os fundos vão para os tons 900 da rampa e o texto do tom para 200; a borda translúcida mantém o recorte contra `bg-app`.
- Em `medium` e maiores o Banner acompanha a largura do conteúdo (máximo `size-form-max` em formulários, `size-content-max` em painel único); nunca atravessa os dois painéis do layout lista-detalhe: ele pertence a um painel.
- Em foldables, não posicione o Banner sobre a dobradiça; ele fica no painel a que se refere.

## Mapeamento por plataforma

| Parte | Jetpack Compose (Material 3) | SwiftUI (iOS 26) | React (web) |
|---|---|---|---|
| Contêiner | Sem componente M3 equivalente: `Surface(color = MfpColors.infoBg, shape = RoundedCornerShape(16.dp), border = BorderStroke(1.dp, MfpColors.infoFg.copy(alpha = .28f)))` com `Row` | View própria `MFPBanner(tone: .info)` com `HStack` + `Label`, fundo `RoundedRectangle(cornerRadius: 16)` | `<Banner tone="info">` → `<section class="mfp-banner mfp-banner--info">` |
| Anúncio | `Modifier.semantics { liveRegion = LiveRegionMode.Polite }` (Assertive no erro) | `AccessibilityNotification.Announcement(...).post()` ao aparecer | `role="status"` / `role="alert"` |
| Ações | `TextButton` / `FilledTonalButton` (ver [Button](../Button/README.md)) | `Button` com `.mfpSecondary` / `.borderless` | `<Button size="sm">` |
| Fechar | `IconButton` com `contentDescription = "Fechar aviso"` | `Button { } label: { Image(systemName: "xmark") }` com `.accessibilityLabel` | `<IconButton aria-label="Fechar aviso">` |
