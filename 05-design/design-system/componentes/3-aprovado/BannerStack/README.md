---
id: DS-COMP-BANNERSTACK
status: aprovado
deriva_de: [05-design/design-system/README, 05-design/design-system/componentes/3-aprovado/Banner/README, 01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-19
aprovado_em: 2026-12-19
---

# BannerStack

Pilha de [Banners](../Banner/README.md) de atenção: quando uma tela tem **dois ou mais avisos**, eles viram um só, que mostra o primeiro aviso e "Mais N avisos"; tocar abre a lista, como as notificações do Android. Nasceu no cardápio (`RF-ALI-CARDAPIO-009`, `RN-ALI-CARDAPIO-015`, feedback ALI-04). Um aviso sozinho continua sendo um Banner comum.

Prévia: [`preview.html`](preview.html). Classes `mfp-banner-stack` (`--collapsed`, `--expanded`), `__peek` e `__toggle` em [`../../mfp-components.css`](../../mfp-components.css) (seção "BannerStack"), em volta de `mfp-banner`.

## Anatomia

```
Recolhido                                         Aberto
[!] Meta de proteína de Marina não atendida [x]   [!] Meta de proteína de Marina...  [x]
    Nos dias 15 e 18 ...                          [!] Poucas receitas compatíveis... [x]
    [Ver receitas]                                [!] Poucas receitas para variar    [x]
 ▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔ (camadas)      Mostrar menos ⌃
Mais 2 avisos ⌄
```

- O primeiro aviso é o mais importante pela ordem da regra da tela (no cardápio, `RN-ALI-CARDAPIO-015`).
- Recolhido: o primeiro aviso inteiro, uma ou duas **camadas** atrás dele (uma por aviso escondido, no máximo duas) e o botão de texto "Mais N avisos".
- Aberto: todos os avisos, um abaixo do outro, e o botão "Mostrar menos".
- Cada aviso tem o **Fechar** do Banner (`aria-label` "Fechar aviso"). Fechar o primeiro aviso, recolhido, traz o seguinte para o alto; com um aviso só, a pilha vira um Banner comum.

## Variantes e estados

| Estado | Como aparece | Token |
|---|---|---|
| Recolhido (padrão a cada abertura da tela) | Primeiro aviso, camadas e "Mais N avisos" | `warning-bg`, borda com 28 % de `warning-fg` nas camadas |
| Aberto | Todos os avisos com `space-2` entre eles, "Mostrar menos" | — |
| Um aviso | Sem pilha: Banner comum | — |
| Foco | Anel `border-focus` no botão e no Fechar | `:focus-visible` |

Só avisos de atenção (`--warning`) se empilham. Informação, sucesso e erro continuam como Banners separados (o "Rascunho" do cardápio fica fora da pilha).

## Acessibilidade

- O botão tem `aria-expanded` e `aria-controls` apontando para a pilha; o nome diz quantos avisos estão escondidos ("Mais 2 avisos").
- Os avisos escondidos ficam fora da árvore de acessibilidade (`display: none`); as camadas têm `aria-hidden`.
- Ao fechar um aviso, o foco vai para o aviso seguinte ou, sem avisos, para o título da seção.
- Área de toque de 44 px no botão e no Fechar.

## Mapeamento

| Plataforma | Implementação |
|---|---|
| Android | `Column` com o primeiro `MfpBanner` e camadas (`Box` com fundo e borda do tom) sob ele; `TextButton` com `semantics { stateDescription }`; `AnimatedVisibility` ao abrir |
| iOS | `VStack` com o primeiro `MFPBanner` e camadas; `Button` com `.accessibilityValue("recolhido"/"aberto")`; `withAnimation` ao abrir |
| Web | `div.mfp-banner-stack` com os `mfp-banner`; `button[aria-expanded]`; classes acima |

## Onde é usado

- `Cardapio`, estados `rascunho`, `aprovado` e `avisos` (`RF-ALI-CARDAPIO-009`, `RF-ALI-RESTRICAO-004`).
