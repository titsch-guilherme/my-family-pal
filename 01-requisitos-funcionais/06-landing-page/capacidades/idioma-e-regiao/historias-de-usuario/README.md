---
id: HU-LND-IDIOMA
status: proposto
deriva_de: [01-requisitos-funcionais/06-landing-page/capacidades/idioma-e-regiao]
afeta: [landing-page, web-app]
atualizado: 2026-12-08
---

# historias-de-usuario — idioma-e-regiao

Tela de referência: `05-design/telas/3-aprovado/landing-page/LandingInicio/` (troca de idioma no cabeçalho e no rodapé, sugestão de idioma); vale para todas as telas de `05-design/telas/1-rascunho/landing-page/`.

### RF-LND-IDIOMA-001 — Todo o conteúdo em en-US e pt-BR

**Como** visitante dos EUA ou do Brasil, **quero** ler a landing inteira no meu idioma, **para** entender o produto sem tradutor.

- Origem: (decidido em 2026-12-07, PQ-147, `VIS-PQ-04`); `RNF-I18N-001`. Regras: `RN-LND-IDIOMA-001`, `RN-LND-IDIOMA-008`.
- Tela: todas as telas da landing.
- Componentes: landing-page.

**Critérios de aceite**

```gherkin
Cenário: Páginas nos dois idiomas
  Então a página inicial, recursos, privacidade, termos, exclusão de conta e 404 existem em en-US e em pt-BR
  E nenhum texto visível aparece no idioma errado

Cenário: Atributo de idioma
  Dado que o visitante abre a versão pt-BR de uma página
  Então o documento declara o idioma pt-BR

Cenário: Nome e logotipo
  Então o nome "My Family Pal" e o logotipo são os mesmos nos dois idiomas
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Páginas nos dois idiomas | land | land | land | land |
| C02 Atributo de idioma | — | land | — | land |
| C03 Nome e logotipo | — | land | — | land |

### RF-LND-IDIOMA-002 — Idioma da primeira visita

**Como** visitante que prefere português, **quero** ser avisado de que há versão em português, **para** não ter de procurar a troca de idioma.

- Origem: (decidido em 2026-12-08, LND-P-02); idioma padrão en-US (decidido em 2026-12-08, LND-P-12). Regras: `RN-LND-IDIOMA-001`, `RN-LND-IDIOMA-004`, `RN-LND-IDIOMA-005`. Fluxo: `FL-LND-IDIOMA-01`.
- Tela: `05-design/telas/3-aprovado/landing-page/LandingInicio/` (estado com a sugestão de idioma).
- Componentes: landing-page.

**Critérios de aceite**

```gherkin
Cenário: Endereço sem idioma, navegador em inglês
  Dado que o visitante não tem idioma escolhido e o navegador prefere inglês
  Quando ele abre https://my-family-pal.com/
  Então a página abre em en-US, sem sugestão de troca

Cenário: Endereço sem idioma, navegador em português
  Dado que o visitante não tem idioma escolhido e o navegador prefere português
  Quando ele abre https://my-family-pal.com/
  Então a página abre em en-US
  E mostra uma sugestão discreta "Ver em português?" com a opção de trocar e a de dispensar
  E a página não é redirecionada automaticamente

Cenário: Escolha anterior
  Dado que o visitante já escolheu pt-BR antes neste navegador
  Quando ele abre https://my-family-pal.com/
  Então a versão pt-BR da página inicial abre, porque a escolha manual tem prioridade (RN-LND-IDIOMA-005)

Cenário: Endereço com idioma explícito
  Dado que o visitante abre um endereço da versão pt-BR
  Então a página abre em pt-BR, qualquer que seja o idioma do navegador

Cenário: Outro idioma no navegador
  Dado que o navegador prefere um idioma que não é inglês nem português
  Então a página abre em en-US, sem sugestão
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Endereço sem idioma, navegador em inglês | — | land | — | land |
| C02 Endereço sem idioma, navegador em português | — | land | land | land |
| C03 Escolha anterior | — | land | — | land |
| C04 Endereço com idioma explícito | — | land | — | land |
| C05 Outro idioma no navegador | — | land | — | land |

### RF-LND-IDIOMA-003 — Trocar o idioma na mesma página

**Como** visitante, **quero** trocar o idioma sem perder o ponto em que estou, **para** continuar a leitura no outro idioma.

- Origem: pedido. Regras: `RN-LND-IDIOMA-005`, `RN-LND-IDIOMA-006`. Fluxo: `FL-LND-IDIOMA-02`.
- Tela: cabeçalho e rodapé de todas as telas (`05-design/telas/1-rascunho/landing-page/`).
- Componentes: landing-page.

**Critérios de aceite**

```gherkin
Cenário: Trocar na página de recursos
  Dado que o visitante está em /features/#nutrition em en-US
  Quando ele escolhe "Português (Brasil)"
  Então a versão pt-BR da página de recursos abre na seção de alimentação

Cenário: Nome dos idiomas
  Então a troca de idioma mostra cada idioma no próprio idioma: "English (US)" e "Português (Brasil)"

Cenário: Escolha lembrada
  Dado que o visitante trocou para pt-BR
  Quando ele volta à landing outro dia no mesmo navegador
  Então a escolha pt-BR é respeitada (RN-LND-IDIOMA-005)
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Trocar na página de recursos | — | land | — | land |
| C02 Nome dos idiomas | — | land | land | land |
| C03 Escolha lembrada | — | land | — | land |

### RF-LND-IDIOMA-004 — Endereço por idioma e indicação aos buscadores

**Como** visitante que recebe um link, **quero** que o link abra no idioma em que foi compartilhado, **para** ler o que a outra pessoa leu; **e como** equipe do produto, **quero** que os buscadores mostrem a versão certa para cada idioma.

- Origem: `RNF-LANDING-I18N-001`, `RNF-LANDING-SEO-001`; forma dos endereços (decidido em 2026-12-08, LND-P-02). Regras: `RN-LND-IDIOMA-002`, `RN-LND-IDIOMA-003`.
- Tela: nenhuma (comportamento de endereço).
- Componentes: landing-page.

**Critérios de aceite**

```gherkin
Cenário: Um endereço por idioma
  Então cada página tem um endereço em en-US e outro em pt-BR
  E o endereço en-US não tem prefixo de idioma e o pt-BR começa com /pt-br/

Cenário: Indicação das versões
  Dado que um buscador lê qualquer página
  Então a página indica a versão en-US, a versão pt-BR e a versão padrão (en-US)
  E o endereço canônico de cada versão é ela mesma, no domínio principal

Cenário: Endereços que não têm idioma
  Então /invite/{token}, /app, /api, /agent e /.well-known/ não ganham prefixo de idioma

Cenário: Sitemap
  Então o sitemap lista as duas versões de cada página
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Um endereço por idioma | — | land | — | land |
| C02 Indicação das versões | — | land | — | land |
| C03 Endereços que não têm idioma | land | land | — | land |
| C04 Sitemap | — | land | land | land |

### RF-LND-IDIOMA-005 — Idioma levado ao app

**Como** visitante que leu a landing em português, **quero** que o app no navegador comece em português, **para** não trocar o idioma de novo.

- Origem: (decidido em 2026-12-08, LND-P-02); preferência do usuário no servidor é PQ-211. Regras: `RN-LND-IDIOMA-007`.
- Tela: nenhuma na landing.
- Componentes: landing-page, web-app.

**Critérios de aceite**

```gherkin
Cenário: Usar no navegador em pt-BR
  Dado que o visitante está na versão pt-BR da landing
  Quando ele toca em "Usar no navegador" ou em "Entrar"
  Então o web-app abre com pt-BR como idioma inicial
  E, depois do login, vale o idioma do perfil do usuário, se ele já tiver um
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Usar no navegador em pt-BR | — | land, web | — | land, web |

### RF-LND-IDIOMA-006 — Selos das lojas e formatos por idioma

**Como** visitante, **quero** selos das lojas e datas no formato do meu idioma, **para** reconhecer as lojas e ler as datas sem confusão.

- Origem: `RNF-I18N-003`; regras de marca das lojas. Regras: `RN-LND-INICIO-004`, `RN-LND-IDIOMA-008`.
- Tela: `05-design/telas/3-aprovado/landing-page/LandingInicio/`, `LandingPrivacidade/`.
- Componentes: landing-page.

**Critérios de aceite**

```gherkin
Cenário: Selos localizados
  Dado que o visitante está na versão pt-BR
  Então os selos mostram "Disponível no Google Play" e "Baixar na App Store" nas versões oficiais em português

Cenário: Data de vigência
  Dado que a data de vigência é 15 de janeiro de 2027
  Então a versão en-US mostra "January 15, 2027" ou "01/15/2027"
  E a versão pt-BR mostra "15 de janeiro de 2027" ou "15/01/2027"
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Selos localizados | — | land | — | — |
| C02 Data de vigência | — | land | land | land |

