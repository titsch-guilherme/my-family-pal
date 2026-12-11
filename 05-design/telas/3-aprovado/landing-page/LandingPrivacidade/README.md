---
id: TELA-LND-PRIVACIDADE
status: aprovado
modulo: landing-page
componentes: [SiteHeader, SiteFooter, Accordion, Banner, ConsentBanner, Button, Checkbox]
deriva_de: [01-requisitos-funcionais/06-landing-page, 00-visao/proposta-de-valor, 00-visao/roadmap, 05-design/marca, 05-design/telas/landing-page.md]
afeta: [landing-page]
atualizado: 2026-12-11
aprovado_em: 2026-12-11
---

# Política de privacidade (`/privacy/`) e modelo dos Termos de uso (`/terms/`)

Protótipo: [`LandingPrivacidade.dc.html`](LandingPrivacidade.dc.html) (abrir por um servidor local, ver [como abrir](../../../README.md#como-abrir)). Página inteira e responsiva. A barra "Protótipo" flutuante troca estado, tema e tamanho e pode ser ocultada; `&dock=0` abre sem ela.

| | |
|---|---|
| Estados (`?state=`) | `privacidade`, `termos` (mesmo modelo), `consentimento`, `en-US` |
| Tema (`?theme=`) | `system`, `light`, `dark` |
| Tamanhos de tela | `compact`, `medium`, `expanded`, `large` no próprio protótipo (`?size=`, moldura de 390, 673, 1024 e 1440 px): sumário em Accordion "Nesta página" no topo até o tablet; sumário fixo à esquerda na web (≥ 1040 px). Sem ActionDock: a página não tem ação primária de botão |
| Requisitos | RF-LND-LEGAL-001, -002, -003, -005; RN-LND-LEGAL-007 (âncora `#dependents`) |
| Componentes do design system | [SiteHeader](../../../../design-system/componentes/3-aprovado/SiteHeader/README.md), [SiteFooter](../../../../design-system/componentes/3-aprovado/SiteFooter/README.md), [Accordion](../../../../design-system/componentes/3-aprovado/Accordion/README.md), [Banner](../../../../design-system/componentes/3-aprovado/Banner/README.md), [ConsentBanner](../../../../design-system/componentes/3-aprovado/ConsentBanner/README.md), [Button](../../../../design-system/componentes/3-aprovado/Button/README.md), [Checkbox](../../../../design-system/componentes/3-aprovado/Checkbox/README.md) |
| Classes usadas | `mfp-banner--warning` (texto provisório), `mfp-accordion` (sumário no celular), `mfp-link` |

Visão do módulo, rastreabilidade e pontos a confirmar: [`landing-page.md`](../../../landing-page.md).

## Leitura de texto longo

- Coluna de texto de até 68 caracteres, DM Sans 17/1,7, títulos de seção em Fraunces 26 px; listas com espaço entre itens.
- **Sumário:** em ≥ 1040 px, coluna fixa à esquerda (`position: sticky`) com a lista numerada de seções; abaixo disso, um Accordion "Nesta página" fechado no topo.
- Cabeçalho do documento: título, **versão e data de vigência** (RN-LND-LEGAL-004) e Banner `--warning` "Texto provisório" (só `dev`, RN-LND-LEGAL-002; some na versão aprovada).
- Âncoras estáveis, em inglês e iguais nos dois idiomas (RN-LND-LEGAL-007). Política: `#who-we-are`, `#data-we-collect`, `#how-we-use-data`, `#dependents` (alvo do aviso de dependente em `Convite`), `#health-data`, `#sharing`, `#cookies`, `#waitlist`, `#your-rights`, `#account-deletion`, `#contact`. Termos: `#acceptance`, `#your-account`, `#assistant`, `#what-the-app-is-not`, `#your-content`, `#ending-use`, `#contact`.
- Endereços: `/privacy/` e `/terms/` em en-US (primário); `/pt-br/privacy/` e `/pt-br/terms/` em pt-BR, com o mesmo caminho em inglês.
- O texto é **marcador**: o conteúdo jurídico é do responsável (PQ-051, LND-P-08). O contato público é `support@my-family-pal.com` (decisão do responsável na rodada r01 da landing).

## Estados

- **`privacidade`:** 10 seções (quem somos, dados coletados, uso, dependentes, saúde, compartilhamento, cookies, direitos, exclusão e retenção, contato).
- **`termos`:** o mesmo modelo com 7 seções; vale para `/terms/` (e `/pt-br/terms/`).
- **`en-US`:** a política em inglês (os termos também trocam com o botão de idioma).

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/`.
- Os estados cobrem os requisitos citados, nos temas claro e escuro, nos quatro tamanhos (`compact`, `medium`, `expanded`, `large`).
- Os pontos "a confirmar" desta tela em `landing-page.md` foram decididos ou aceitos como estão.
