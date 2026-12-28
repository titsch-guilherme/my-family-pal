---
id: DS-COMP-MODULESCENE
status: aprovado
deriva_de: [05-design/design-system/README, 01-requisitos-funcionais/09-onboarding/capacidades/apresentacao-dos-modulos, ADR-0080, ADR-0091]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-27
aprovado_em: 2026-12-24
---

# ModuleScene

Cena animada que representa um módulo do app. As mesmas oito formas, nas cores dos quatro blocos da marca (ADR-0080), mudam de posição, tamanho e raio para formar cada desenho: os blocos do símbolo viram pessoas, depois um prato, uma barra de treino, um calendário e uma conversa (`RF-ONB-MODULOS-004`). As mesmas formas também ilustram a espera enquanto o cardápio é gerado (`RF-ALI-CARDAPIO-018`).

Prévia: [`preview.html`](preview.html). Classes `mfp-module-scene`, `mfp-module-scene--still` e as formas `__n`, `__a`, `__b`, `__c`, `__d1` a `__d4` em [`../../mfp-components.css`](../../mfp-components.css) (seção "ModuleScene").

## Anatomia

| Formas | Papel |
|---|---|
| `n`, `a`, `b`, `c` | Os quatro blocos da marca: nogueira, sálvia, rosé e abeto. Estão em todas as cenas |
| `d1` a `d4` | Detalhes da cena (cabeça, prato, talher, linha de texto). Somem quando a cena não os usa |

A área de desenho tem 320 × 280 unidades e cresce sem distorcer. Não há texto dentro do desenho.

## Cenas

| `data-scene` | O que as formas montam |
|---|---|
| `welcome` | O símbolo da marca |
| `family` | Quatro pessoas, da mais alta para a mais baixa |
| `nutrition` | Prato posto, com os talheres |
| `health` | Pessoa levantando uma barra |
| `tasks-calendar` | Página de calendário com três itens |
| `assistant` | Conversa com o assistente digitando |
| `menu-recipes` | Caderno de receitas aberto (geração do cardápio) |
| `menu-pot` | Panela no fogo, com a fumaça subindo (geração do cardápio) |
| `menu-scale` | Balança com os alimentos (geração do cardápio) |
| `menu-week` | A semana em blocos (geração do cardápio) |

Os números de cada cena ficam em [`scenes.json`](scenes.json), que é a fonte para as três plataformas. O trecho do CSS é gerado: depois de mudar o arquivo, rode `python3 -I 05-design/_ferramentas/gerar_cenas.py gerar`.

## Movimento

- Cada forma leva 700 ms, com um leve passar do ponto no fim (`cubic-bezier(.3, 1.25, .4, 1)`), e começa um pouco depois da anterior. A cena toda termina em até 1,2 segundo, toca uma vez e para.
- Trocar de cena no meio leva as formas da posição em que estão para a nova, sem salto.
- **Em sequência, numa espera:** a tela troca de cena a cada 1,6 segundo, tempo para a cena terminar de se montar e parar um instante. Nunca repete a mesma cena duas vezes seguidas. Hoje só a geração do cardápio usa (`RN-ALI-CARDAPIO-023`).
- **Movimento reduzido:** a cena aparece pronta (`prefers-reduced-motion` ou `--still`).

## Tema

As cores vêm de variáveis próprias da cena, com um valor para o tema claro e outro para o escuro, tiradas das paletas da marca. A cena não usa a cor de ação para dizer nada: é só ilustração.

## Acessibilidade

Decorativa: fica escondida do leitor de tela (`aria-hidden="true"`). O que ela mostra está no título e no texto da página.

## Mapeamento

| Plataforma | Implementação |
|---|---|
| Android | `Canvas` em Compose, com `animateFloatAsState` por medida e `spring` equivalente; lê `ANIMATOR_DURATION_SCALE` |
| iOS | `RoundedRectangle` em `ZStack` no SwiftUI, com `withAnimation(.timingCurve)`; lê `accessibilityReduceMotion` |
| Web | `<svg>` com oito `<rect>` e as classes acima |
