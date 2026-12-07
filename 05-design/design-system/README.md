---
id: DS-README
status: rascunho
deriva_de: [00-visao/proposta-de-valor, 05-design/prototipos/0-prototipo-inicial]
afeta: [05-design/prototipos, 05-design/marca]
atualizado: 2026-12-07
---

# design-system

Tokens, componentes e padrões compartilhados entre plataformas (Android, iOS e web-admin).
Design é suporte de nível 4: este material não cria requisitos, apenas dá forma visual aos que já existem.

## Conteúdo

| Arquivo | O que é |
|---|---|
| [`referencia-visual.html`](referencia-visual.html) | Página autocontida com as fotos de referência, paleta, papéis semânticos, componentes de exemplo, contraste e tipografia. Tem alternância claro/escuro. Abra no navegador. |
| [`tokens/tokens.json`](tokens/tokens.json) | Tokens no formato W3C Design Tokens (DTCG). |
| [`tokens/tokens.css`](tokens/tokens.css) | Os mesmos tokens como variáveis CSS (`--mfp-*`), com tema claro e escuro. |
| [`referencias/`](referencias/) | As duas fotos que originaram a paleta. |

## Referências da paleta

| Foto | O que dela entrou na paleta |
|---|---|
| [`referencias/cozinha-salvia.jpg`](referencias/cozinha-salvia.jpg) (Ideal Home, via Google Imagens; uso interno de referência) | Verde-sálvia dos armários, ripado escurecido, nogueira da bancada, latão dos puxadores, azul dos potes de porcelana, creme da parede. |
| [`referencias/arvore-abeto.jpg`](referencias/arvore-abeto.jpg) | Verde profundo do abeto, rosé fosco das bolas, champanhe facetado, luz quente, grafite do piso. |

Rampas primitivas: `salvia`, `abeto`, `rose`, `latao`, `nogueira`, `porcelana`, `neutro` e `cereja`. A `cereja` (vermelho) não vem das fotos: é uma cor funcional, só para erro.
As fotos têm balanço quente e baixa saturação; por isso a sálvia foi levada um pouco mais para o verde do que o medido (matiz ≈ 76° em vez de ≈ 62°).

## Regras de uso

1. As telas usam **papéis semânticos** (`--mfp-action-primary-bg`, `--mfp-text-secondary`…), nunca os primitivos diretamente. É assim que o tema escuro funciona sem retrabalho.
2. **Ações primárias são rosé:** `rose.600` (`#9A4A52`) nos botões, com texto branco (6,04:1). `action-secondary-*` usa o tom claro da mesma rampa. Um botão primário por vista.
3. **A cor da marca é salvia.700** (`#4A5539`), em faixas e identidade. `salvia.500` (`#7A8460`) tem 3,96:1 sobre branco, então serve só para ilustração e elementos grandes, nunca para texto.
4. **O latão (amarelo) é só para atenção:** `warning-bg` e `warning-fg`. Não use em botões, enfeites ou nutrientes. Erro usa `cereja` (`danger-*`), nunca o rosé, que é a cor das ações.
5. Alimentação usa sálvia, Saúde usa porcelana, Assistente usa abeto. Nutrientes: proteína sálvia, carboidrato nogueira, gordura porcelana.
6. A cor nunca é o único sinal: estados também levam texto ou ícone.
7. Alvos de toque de pelo menos 44 px; campos de texto com 16 px (evita zoom automático no iOS).

## Contraste (WCAG 2.2)

Texto: mínimo 4,5:1. Gráficos e componentes de interface: 3:1. Valores calculados pelo script de geração; todos passam nos dois temas.

| Par | Mín. | Claro | Escuro |
|---|---:|---:|---:|
| Texto principal sobre fundo do app | 4.5 | 15.18 | 16.97 |
| Texto principal sobre superfície (cartão) | 4.5 | 16.53 | 15.18 |
| Texto secundário sobre fundo do app | 4.5 | 6.59 | 6.88 |
| Texto secundário sobre superfície | 4.5 | 7.18 | 6.16 |
| Link sobre fundo do app | 4.5 | 8.10 | 10.78 |
| Botão primário (texto sobre fundo) | 4.5 | 7.93 | 7.77 |
| Botão secundário | 4.5 | 8.41 | 8.77 |
| Botão de destaque (latão) | 4.5 | 8.89 | 8.89 |
| Texto sobre marca (faixa sálvia) | 4.5 | 7.93 | 10.73 |
| Sucesso | 4.5 | 8.74 | 8.78 |
| Aviso | 4.5 | 6.73 | 10.14 |
| Erro | 4.5 | 7.51 | 11.49 |
| Informação | 4.5 | 7.90 | 8.70 |
| Módulo Alimentação | 4.5 | 8.41 | 8.77 |
| Módulo Saúde | 4.5 | 7.90 | 8.70 |
| Assistente | 4.5 | 6.48 | 9.14 |
| Foco (anel) sobre fundo do app — UI | 3 | 7.28 | 8.36 |
| Barra de proteína sobre superfície — UI | 3 | 6.04 | 7.60 |
| Barra de carboidrato sobre superfície — UI | 3 | 4.80 | 8.89 |
| Barra de gordura sobre superfície — UI | 3 | 4.73 | 6.96 |

## Tipografia

| Uso | Fonte | Licença |
|---|---|---|
| Interface e leitura | [DM Sans](https://fonts.google.com/specimen/DM+Sans) | SIL OFL 1.1 |
| Títulos e números de destaque | [Fraunces](https://fonts.google.com/specimen/Fraunces) (600) | SIL OFL 1.1 |

Ambas são open source e já aparecem no protótipo inicial. A página de referência carrega as fontes do Google Fonts; **os apps nativos (Kotlin e Swift) precisam empacotar os arquivos TTF**, junto com o texto da licença OFL.

## Como consumir

- **Web:** importe `tokens/tokens.css`. Para forçar um tema, use `data-theme="light"` ou `data-theme="dark"` no elemento `<html>`; sem o atributo, vale a preferência do sistema.
- **Android e iOS:** ler `tokens/tokens.json`. Gerar `colors.xml` e `Color+MFP.swift` com Style Dictionary é uma **proposta em aberto**, não uma decisão.

## Mapeamento a partir do protótipo

| Cor no protótipo | Token |
|---|---|
| `#2F6B4F` | salvia.700 (marca); os botões primários passam a rose.600 |
| `#FBF7F0` | neutro.50 |
| `#1F2A24` | neutro.900 |
| `#5B665F` | neutro.600 |
| `#C4522D` | cereja.500 (erro) |
| `#2F5D8A` | porcelana.700 |
| `#D9A21B` | latao.300 (só atenção) |

## Questões em aberto

- Aprovar o rosé como cor das ações primárias e a sálvia escura como cor da marca; no protótipo as duas funções eram do verde `#2F6B4F`.
- Aprovar a `cereja` como vermelho de erro, que não vem das fotos.
- Confirmar o uso da foto da cozinha (Ideal Home) apenas como referência interna; trocar por uma foto própria ou licenciada se o material for publicado.
- Escolher a ferramenta que vai transformar os tokens em código nativo.
- Definir escala de tipografia para o web-admin (telas densas).
