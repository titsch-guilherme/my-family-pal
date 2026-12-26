---
id: TELA-LND-EXCLUIRCONTA
status: aprovado
modulo: landing-page
componentes: [SiteHeader, SiteFooter, ActionDock, Button, Banner, Card, ConsentBanner, Checkbox]
deriva_de: [01-requisitos-funcionais/06-landing-page, 00-visao/proposta-de-valor, 00-visao/roadmap, 05-design/marca, 05-design/telas/landing-page.md]
afeta: [landing-page]
atualizado: 2026-12-11
aprovado_em: 2026-12-11
---

# Excluir conta (`/delete-account/`)

Protótipo: [`LandingExcluirConta.dc.html`](LandingExcluirConta.dc.html) (abrir por um servidor local, ver [como abrir](../../../README.md#como-abrir)). Página inteira e responsiva. A barra "Protótipo" flutuante troca estado, tema e tamanho e pode ser ocultada; `&dock=0` abre sem ela.

| | |
|---|---|
| Estados (`?state=`) | `padrao`, `consentimento`, `en-US` |
| Tema (`?theme=`) | `system`, `light`, `dark` |
| Tamanhos de tela | `compact`, `medium`, `expanded`, `large` no próprio protótipo (`?size=`, moldura de 390, 673, 1024 e 1440 px): uma coluna de leitura de até 68 caracteres em todos; os dois cartões ficam lado a lado a partir do foldable. "Abrir no navegador" fica no ActionDock em todos os tamanhos |
| Requisitos | RF-LND-LEGAL-004, -005; RN-LND-LEGAL-005, -008; RF-IDF-AUTH-010 (o ato acontece no app) |
| Componentes do design system | [SiteHeader](../../../../design-system/componentes/3-aprovado/SiteHeader/README.md), [SiteFooter](../../../../design-system/componentes/3-aprovado/SiteFooter/README.md), [ActionDock](../../../../design-system/componentes/3-aprovado/ActionDock/README.md), [Button](../../../../design-system/componentes/3-aprovado/Button/README.md), [Banner](../../../../design-system/componentes/3-aprovado/Banner/README.md), [Card](../../../../design-system/componentes/3-aprovado/Card/README.md), [ConsentBanner](../../../../design-system/componentes/3-aprovado/ConsentBanner/README.md), [Checkbox](../../../../design-system/componentes/3-aprovado/Checkbox/README.md) |
| Classes usadas | lista numerada de passos, `mfp-action-dock` + `mfp-button--primary --lg` ("Abrir no navegador" → `/app`), `mfp-banner--warning` (único administrador), `mfp-card` (o que é excluído / o que pode ser mantido), `mfp-link` (mailto) |

Visão do módulo, rastreabilidade e pontos a confirmar: [`landing-page.md`](../../../landing-page.md).

## Conteúdo

Página **informativa** exigida pelas lojas (PQ-180): não tem formulário e não exclui nada (RN-LND-LEGAL-005).

1. Passos no app ou no navegador: Perfil → Excluir conta → ler o que será excluído e confirmar que é a pessoa, com o Google ou com a senha atual (reautenticação e confirmação reforçada de `RF-IDF-AUTH-010`; tela `PerfilAdulto` estado `confirmarExcluirConta`).
2. "Abrir no navegador" (primária) leva a `/app` (com o idioma da página). Fica no [ActionDock](../../../../design-system/componentes/3-aprovado/ActionDock/README.md) (regra 11): fixo no rodapé da página, largura total no `compact`, alinhado ao fim da coluna a partir do `medium`.
3. "Não consegue entrar?": e-mail de suporte `support@my-family-pal.com`, o contato público único (decisão do responsável na rodada r01 da landing).
4. Aviso para o único administrador (Banner `--warning`, latão só aqui como atenção). A regra ainda está em aberto (pergunta 0 de `fluxos/README.md`).
5. O que é excluído / o que pode ser mantido, em dois cartões. Os prazos seguem `RN-IDF-AUTH-010` e `RNF-PRIV-006` e precisam de confirmação.

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/`.
- Os estados cobrem os requisitos citados, nos temas claro e escuro, nos quatro tamanhos (`compact`, `medium`, `expanded`, `large`).
- Os pontos "a confirmar" desta tela em `landing-page.md` foram decididos ou aceitos como estão.
