---
id: DS-I18N
status: proposto
deriva_de: [99-temp/brief-iteracao-7 (PQ-147, PQ-001), 02-requisitos-nao-funcionais/01-sistema/internacionalizacao, 05-design/marca/README, 05-design/design-system/adaptatividade]
afeta: [app-android, app-ios, web-app, web-admin-app, landing-page, 05-design/marca]
atualizado: 2026-12-07
---

# Internacionalização e unidades de medida (diretrizes de design)

Decisões do responsável (2026-12-07): **multi-idioma desde o início** (PQ-147), **en-US e pt-BR**, com controle de **unidade de medida**; **EUA é o mercado primário e o Brasil o secundário** (PQ-001); o catálogo de alimentos é **dos EUA inicialmente**. Este documento só dá forma de design a essas decisões; o requisito está em [`02-requisitos-nao-funcionais/01-sistema/internacionalizacao`](../../02-requisitos-nao-funcionais/01-sistema/internacionalizacao/README.md).

## 1. Idiomas

| Regra | Diretriz |
|---|---|
| Idiomas iniciais | **en-US** e **pt-BR**, ambos completos no lançamento. Nenhum texto fixo no código de tela: tudo vem de recursos de tradução. |
| Idioma padrão | O do sistema/navegador, se for um dos dois; senão en-US. A pessoa pode trocar nas configurações. |
| Chaves, não frases | Textos de interface são identificados por chave; o tom de voz de cada idioma está em [`../marca/README.md`](../marca/README.md#tom-de-voz). |
| Plurais e gênero | Use a regra de plural do idioma (ICU/CLDR), nunca "item(s)". Mantenha texto neutro em gênero nas telas genéricas (já vale em pt-BR). |
| Direção do texto | Só da esquerda para a direita nos dois idiomas; não use `left/right` fixos onde `start/end` serve (prepara idiomas futuros). |

## 2. Expansão de texto

- Projete para **~30% mais comprimento** que o texto de referência (pt-BR costuma ser maior que en-US; outros idiomas podem ser ainda maiores).
- Botões, abas, selos e itens de navegação **quebram linha ou truncam com reticências com o nome completo acessível**, nunca cortam sem aviso. Prefira rótulos curtos e verbos.
- Nada de largura fixa em texto: use larguras mínimas/máximas e deixe o conteúdo crescer (vale o mesmo para a escala de fonte, ver [`adaptatividade.md`](adaptatividade.md)).
- **Teste cada tela** com pseudolocalização (texto +30% e acentos) além de en-US e pt-BR.

## 3. Formatos locais

| Dado | Regra | en-US | pt-BR |
|---|---|---|---|
| Data | Formato do idioma, via API do sistema (nunca montado à mão) | December 6, 2026 · 12/6/2026 | 6 de dezembro de 2026 · 06/12/2026 |
| Hora | Relógio do idioma/sistema | 7:42 PM | 19:42 |
| Número | Separadores do idioma | 54.2 | 54,2 |
| Primeiro dia da semana | Do idioma/região | domingo | segunda |
| Moeda | Só se houver preço; símbolo e posição do idioma | $1,000.00 | R$ 1.000,00 |

## 4. Unidades de medida

- **Seletor de unidade** nas configurações (por pessoa): **métrico** (kg, cm, g, mL, °C) ou **imperial** (lb, ft/in, oz, fl oz, °F). Padrão: imperial com en-US, métrico com pt-BR; a pessoa muda quando quiser, independentemente do idioma.
- O dado é guardado numa unidade canônica e **só a apresentação converte**; o campo de entrada aceita a unidade escolhida e mostra a unidade ao lado do número (nunca número solto).
- Cada pessoa vê as unidades da própria preferência, mesmo na mesma família (ex.: Pedro em kg, Marina em lb).
- **Arredondamento visível**: mostre a precisão apropriada à unidade (ex.: 54,2 kg; 119.5 lb) e não misture unidades na mesma linha (exceto ft/in).
- Nutrientes continuam em g/kcal nos dois sistemas; onde o rótulo do alimento do catálogo dos EUA usa porções caseiras (cup, tbsp), a porção aparece como no catálogo, com o equivalente em gramas.
- Componente: o seletor é um [SegmentedControl](componentes/2-em-revisao/SegmentedControl/README.md) (Métrico | Imperial) numa tela de configurações; a tela de configurações ainda precisa ser desenhada.

## 5. Imagens, ícones e marca

- **Nada de texto em imagens** (ilustrações, capas, imagens de loja nos protótipos), para não depender de idioma; legendas e rótulos são texto real.
- Ícones e ilustrações não devem depender de cultura (gestos, mãos, símbolos de moeda). Evite metáforas idiomáticas.
- O nome **"My Family Pal"** não é traduzido; a assinatura ("A rotina da família, num só lugar.") tem versão em cada idioma ([`../marca/README.md`](../marca/README.md#tom-de-voz)).
- Catálogo de alimentos dos EUA: nomes de alimentos e receitas semente são em inglês; o que a família cadastra fica no idioma em que foi escrito (não é traduzido automaticamente).

## 6. Aviso de cookies e termos

O aviso de consentimento (GA4) e os links de Termos e Privacidade existem nos dois idiomas; ver [`ConsentBanner`](componentes/2-em-revisao/ConsentBanner/README.md).

## Perguntas em aberto

1. Padrão de unidade por região (imperial em en-US, métrico em pt-BR) é só proposta de design; confirmar.
2. O catálogo de alimentos dos EUA terá versão em pt-BR (nomes de alimentos) ou só em inglês no início?
3. Detecção de idioma na landing (pelo navegador) com seletor visível no rodapé: confirmar com o responsável.
