---
id: HU-LND-COOKIES
status: proposto
deriva_de: [01-requisitos-funcionais/06-landing-page/capacidades/consentimento-de-cookies]
afeta: [landing-page, web-app]
atualizado: 2026-12-08
---

# historias-de-usuario — consentimento-de-cookies

Tela de referência: `05-design/telas/3-aprovado/landing-page/LandingInicio/` (estados com o aviso de cookies e com o painel de preferências). O aviso aparece igual em `LandingRecursos`, `LandingPrivacidade`, `LandingExcluirConta` e `Landing404`.

### RF-LND-COOKIES-001 — Aviso de cookies na primeira visita

**Como** visitante, **quero** ser perguntado sobre a medição antes de ela acontecer, **para** decidir se o meu uso do site é medido.

- Origem: `RNF-PRIV-014`, `RNF-LANDING-PRIV-001`. Regras: `RN-LND-COOKIES-001`, `RN-LND-COOKIES-002`, `RN-LND-COOKIES-004`. Fluxo: `FL-LND-COOKIES-01`.
- Tela: `05-design/telas/3-aprovado/landing-page/LandingInicio/` (estado com o aviso).
- Componentes: landing-page.

**Critérios de aceite**

```gherkin
Cenário: Primeira visita
  Dado que o visitante nunca fez uma escolha de cookies neste navegador
  Quando ele abre qualquer página da landing
  Então o aviso de cookies aparece
  E o aviso explica em uma ou duas frases que a medição é usada para entender o uso do site
  E o aviso tem o link para a seção de cookies da Política de privacidade

Cenário: Aviso não bloqueia a página
  Dado que o aviso está aberto
  Então o visitante consegue ler e navegar pela página sem responder
  E o aviso não cobre a chamada principal do hero

Cenário: Visita com escolha já feita
  Dado que o visitante já escolheu e a escolha está válida
  Quando ele abre a landing
  Então o aviso não aparece
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Primeira visita | — | land | land | land |
| C02 Aviso não bloqueia a página | — | land | land | land |
| C03 Visita com escolha já feita | — | land | land | land |

### RF-LND-COOKIES-002 — Aceitar ou recusar com o mesmo esforço

**Como** visitante, **quero** recusar a medição com um toque, como faria para aceitar, **para** não ser empurrado a aceitar.

- Origem: `RNF-PRIV-014` ("recusa tão fácil quanto aceite"). Regras: `RN-LND-COOKIES-001`, `RN-LND-COOKIES-004`.
- Tela: `05-design/telas/3-aprovado/landing-page/LandingInicio/` (estado com o aviso).
- Componentes: landing-page.

**Critérios de aceite**

```gherkin
Cenário: Opções do aviso
  Então o aviso mostra "Aceitar" e "Recusar" no mesmo nível visual e no mesmo passo
  E mostra "Personalizar", que abre o painel de preferências
  E nenhuma opção de medição vem marcada por padrão

Cenário: Recusar
  Quando o visitante toca em "Recusar"
  Então o aviso fecha
  E a medição não é carregada

Cenário: Aceitar
  Quando o visitante toca em "Aceitar"
  Então o aviso fecha
  E a medição passa a ser carregada a partir deste momento (RF-LND-COOKIES-003)

Cenário: Fechar sem escolher
  Dado que o aviso tem um botão de fechar
  Quando o visitante o fecha sem escolher
  Então vale como recusa nesta visita e o aviso volta na próxima visita
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Opções do aviso | land | land | land | land |
| C02 Recusar | land | land | land | land |
| C03 Aceitar | — | land | land | land |
| C04 Fechar sem escolher | land | land | land | land |

### RF-LND-COOKIES-003 — Medição só depois do consentimento

**Como** visitante, **quero** que nenhum rastreador rode antes de eu aceitar, **para** que a minha recusa ou silêncio seja respeitado de fato.

- Origem: `RNF-OBS-009`, `RNF-LANDING-PRIV-001`; GA4 decidido pelo responsável em 2026-12-07. Regras: `RN-LND-COOKIES-002`, `RN-LND-COOKIES-003`, `RN-LND-COOKIES-006`.
- Tela: nenhuma específica (comportamento).
- Componentes: landing-page.

**Critérios de aceite**

```gherkin
Cenário: Antes da escolha
  Dado que o visitante ainda não escolheu
  Então nenhum script de medição é carregado
  E nenhuma requisição vai para domínios do Google Analytics
  E nenhum cookie não essencial é gravado

Cenário: Depois de aceitar
  Dado que o visitante aceitou
  Então a medição registra visitas às páginas e os toques nas chamadas para as lojas, "Usar no navegador" e "Entrar"
  E nenhum evento contém nome, e-mail, token de convite ou outro dado pessoal

Cenário: Página de convite
  Dado que o visitante aceitou e abriu https://my-family-pal.com/invite/{token}
  Então a medição registra a rota como /invite/:token, sem o token (ADR-0023)
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Antes da escolha | land | land | — | land |
| C02 Depois de aceitar | land | land | — | land |
| C03 Página de convite | land | land | — | land |

### RF-LND-COOKIES-004 — Rever a escolha pelo rodapé

**Como** visitante, **quero** mudar a minha escolha depois, **para** retirar ou dar o consentimento quando quiser.

- Origem: pedido; `RNF-PRIV-014` (escolha revogável). Regras: `RN-LND-COOKIES-005`. Fluxo: `FL-LND-COOKIES-02`.
- Tela: rodapé de todas as telas de `05-design/telas/1-rascunho/landing-page/`; painel em `LandingInicio`.
- Componentes: landing-page.

**Critérios de aceite**

```gherkin
Cenário: Abrir as preferências
  Dado que o visitante está em qualquer página da landing
  Quando ele toca em "Preferências de cookies" no rodapé
  Então o painel de preferências abre mostrando a escolha atual

Cenário: Retirar o consentimento
  Dado que o visitante tinha aceitado
  Quando ele desliga a medição e salva
  Então a medição deixa de ser carregada a partir da próxima página
  E os cookies da medição gravados no domínio são apagados

Cenário: Dar o consentimento depois
  Dado que o visitante tinha recusado
  Quando ele liga a medição e salva
  Então a medição passa a ser carregada
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Abrir as preferências | — | land | — | land |
| C02 Retirar o consentimento | land | land | — | land |
| C03 Dar o consentimento depois | land | land | — | land |

### RF-LND-COOKIES-005 — Escolha lembrada e renovada

**Como** visitante, **quero** que a minha escolha seja lembrada, **para** não responder a cada visita.

- Origem: (decidido em 2026-12-08, LND-P-10) (validade de 12 meses e escolha compartilhada com o `web-app`, PQ-201). Regras: `RN-LND-COOKIES-007`, `RN-LND-COOKIES-008`.
- Tela: nenhuma específica.
- Componentes: landing-page, web-app.

**Critérios de aceite**

```gherkin
Cenário: Escolha lembrada
  Dado que o visitante escolheu há menos de 12 meses neste navegador
  Então a landing não pergunta de novo

Cenário: Renovação
  Dado que a escolha tem mais de 12 meses ou as finalidades de medição mudaram
  Quando o visitante abre a landing
  Então o aviso aparece de novo

Cenário: Mesma escolha no web-app
  Dado que o visitante escolheu na landing em my-family-pal.com
  Quando ele abre /app/ no mesmo navegador
  Então o web-app respeita a mesma escolha sem perguntar de novo
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E | Observação |
|---|---|---|---|---|---|
| C01 Escolha lembrada | — | land, web | — | land, web | — |
| C02 Renovação | — | land, web | land, web | — | depende do prazo de renovação, fora do E2E |
| C03 Mesma escolha no web-app | — | land, web | — | land, web | — |

### RF-LND-COOKIES-006 — Landing completa sem consentimento

**Como** visitante que recusou, **quero** usar a landing inteira, **para** não ser punido por recusar.

- Origem: `RNF-PRIV-014`. Regras: `RN-LND-COOKIES-004`.
- Tela: nenhuma específica.
- Componentes: landing-page.

**Critérios de aceite**

```gherkin
Cenário: Tudo funciona após recusar
  Dado que o visitante recusou a medição
  Então ele consegue ler todas as páginas, trocar o idioma, abrir as perguntas frequentes, ir às lojas, ao web-app e à página de convite
  E consegue se inscrever na lista de espera, quando esse modo estiver ativo
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E |
|---|---|---|---|---|
| C01 Tudo funciona após recusar | land | land | land | — |

