---
id: TELA-LND-PRIVACIDADE
status: aprovado
modulo: landing-page
componentes: [SiteHeader, SiteFooter, Accordion, Banner, ConsentBanner, Button, Checkbox]
deriva_de: [01-requisitos-funcionais/06-landing-page, 00-visao/proposta-de-valor, 00-visao/roadmap, 05-design/marca, 05-design/telas/landing-page.md]
afeta: [landing-page]
atualizado: 2026-12-08
aprovado_em: 2026-12-08
---

# Política de privacidade (`/privacidade/`) e modelo dos Termos de uso (`/termos/`)

Protótipo: [`LandingPrivacidade.dc.html`](LandingPrivacidade.dc.html) (abrir por um servidor local, ver [como abrir](../../../README.md#como-abrir)). Página inteira e responsiva: redimensione a janela (celular, tablet, desktop largo). A barra "Protótipo" flutuante pode ser ocultada; `&dock=0` abre sem ela.

| | |
|---|---|
| Estados (`?state=`) | `privacidade`, `termos` (mesmo modelo), `consentimento`, `en-US` |
| Tema (`?theme=`) | `system`, `light`, `dark` |
| Requisitos | RF-LND-LEGAL-001, -002, -003, -005; RN-LND-LEGAL-007 (âncora `#menores`) |
| Componentes do design system | [SiteHeader](../../../../design-system/componentes/3-aprovado/SiteHeader/README.md), [SiteFooter](../../../../design-system/componentes/3-aprovado/SiteFooter/README.md), [Accordion](../../../../design-system/componentes/3-aprovado/Accordion/README.md), [Banner](../../../../design-system/componentes/2-em-revisao/Banner/README.md), [ConsentBanner](../../../../design-system/componentes/3-aprovado/ConsentBanner/README.md), [Button](../../../../design-system/componentes/2-em-revisao/Button/README.md), [Checkbox](../../../../design-system/componentes/2-em-revisao/Checkbox/README.md) |
| Classes usadas | `mfp-banner--warning` (texto provisório), `mfp-accordion` (sumário no celular), `mfp-link` |

Visão do módulo, rastreabilidade e pontos a confirmar: [`landing-page.md`](../../../landing-page.md).

## Leitura de texto longo

- Coluna de texto de até 68 caracteres, DM Sans 17/1,7, títulos de seção em Fraunces 26 px; listas com espaço entre itens.
- **Sumário:** em ≥ 1040 px, coluna fixa à esquerda (`position: sticky`) com a lista numerada de seções; abaixo disso, um Accordion "Nesta página" fechado no topo.
- Cabeçalho do documento: título, **versão e data de vigência** (RN-LND-LEGAL-004) e Banner `--warning` "Texto provisório" (só `dev`, RN-LND-LEGAL-002; some na versão aprovada).
- Âncoras estáveis e iguais nos dois idiomas (ex.: `#menores`, alvo do aviso de menor em `Convite`; RN-LND-LEGAL-007).
- O texto é **marcador**: o conteúdo jurídico é do responsável (PQ-051, LND-P-08). Os e-mails `privacy@`/`hello@` são marcadores até LND-P-03.

## Estados

- **`privacidade`:** 10 seções (quem somos, dados coletados, uso, menores, saúde, compartilhamento, cookies, direitos, exclusão e retenção, contato).
- **`termos`:** o mesmo modelo com 7 seções; vale para `/termos/`.
- **`en-US`:** a política em inglês (os termos também trocam com o botão de idioma).

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/` (SiteHeader, SiteFooter, StoreBadge e Accordion ainda estão em `1-rascunho`).
- Os estados cobrem os requisitos citados, nos temas claro e escuro, em 390, 768 e 1440 px.
- Os pontos "a confirmar" desta tela em `landing-page.md` foram decididos ou aceitos como estão.
