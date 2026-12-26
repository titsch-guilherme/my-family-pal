---
id: TELA-IDF-SOBRE
status: aprovado
modulo: identidade-e-familia
componentes: [Button, IconButton, ListItem, Card, Accordion, TopBar, NavigationRail, Snackbar]
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/sobre-o-app, 05-design/telas/identidade-e-familia.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-25
aprovado_em: 2026-12-13
---

# 14. Sobre o app

Protótipo: [`SobreApp.dc.html`](SobreApp.dc.html) (abrir por um servidor local, ver [como abrir](../../../README.md#como-abrir)). Abre pelo item "Sobre o app" no fim da tela [Família](../Familia/README.md).

| | |
|---|---|
| Estados (`?state=`) | `inicio` (versão e os quatro itens), `faq` (perguntas por assunto, fechadas), `faqAberta` (uma resposta aberta), `licencas` (dados e conteúdo, bibliotecas), `licencaDetalhe` (texto completo de uma licença), `semConexao` (tocou em Termos de Uso sem conexão) |
| Tamanhos de tela | `compact`, `medium`, `expanded`, `large` (`?size=`): tela interna, sem TabBar no celular (RF-APP-NAV-005), com voltar no TopBar; NavigationRail a partir do foldable, conteúdo numa coluna central de até 720 px (`proto-center`). Na lista-detalhe de tablet e web ([FamiliaAdaptativa](../FamiliaAdaptativa/README.md)), esta tela ocupa o painel de detalhe |
| Requisitos | RF-IDF-SOBRE-002 a -006 (o link é RF-IDF-SOBRE-001, nas telas Família) |
| Componentes do design system | [Button](../../../../design-system/componentes/3-aprovado/Button/README.md), [IconButton](../../../../design-system/componentes/3-aprovado/IconButton/README.md), [ListItem](../../../../design-system/componentes/3-aprovado/ListItem/README.md), [Card](../../../../design-system/componentes/3-aprovado/Card/README.md), [Accordion](../../../../design-system/componentes/3-aprovado/Accordion/README.md) (estendido aos apps nesta rodada), [TopBar](../../../../design-system/componentes/3-aprovado/TopBar/README.md), [NavigationRail](../../../../design-system/componentes/3-aprovado/NavigationRail/README.md), [Snackbar](../../../../design-system/componentes/3-aprovado/Snackbar/README.md) |
| Classes usadas | `proto-shell`, `mfp-top-bar` com `mfp-icon-button--outline` (voltar), `mfp-list--divided` + `mfp-list-item` + `mfp-list-item__icon` + `mfp-list-item__chevron` (seta para dentro; ícone de link externo em Termos e Política), `mfp-accordion` (FAQ), `mfp-card` + `mfp-button--text --sm` (fontes de dados), `mfp-snackbar` em `proto-snackbar--no-tabbar` (sem conexão, a 24 px do rodapé em todos os tamanhos, RF-APP-DADOS-004) |
| Textos | Grupo `about` do catálogo de textos; `terms.terms`, `terms.policy`, `common.back` |

## Decisões de desenho

- **Tela interna (sincronização de 2026-12-13):** sem TabBar no celular, como as outras telas abertas da Família (RF-APP-NAV-005), e o aviso "sem conexão" a 24 px do rodapé, como no [Dependente](../Dependente/README.md) e nos apps (RF-APP-DADOS-004). Resolve as DEC-215 e DEC-218.

- **Termos e Política abrem fora:** o item mostra o ícone de link externo no lugar da seta, e o leitor de tela ouve "Abre no navegador" (`about.opensInBrowser`). A data do aceite usa o formato do idioma.
- **Versão em texto simples** sob o nome do app, para quem pede ajuda dizer qual versão tem.
- **Licenças:** "Dados e conteúdo" vem antes das bibliotecas, em cartões com "Ver a fonte" e "Ver a licença". O cartão do Open Food Facts tem também "Baixar os dados", que baixa a cópia aberta do catálogo (`RN-IDF-SOBRE-009`, 2026-12-25); o endereço no protótipo é um exemplo. A lista do protótipo é um exemplo do Android; cada plataforma mostra a lista gerada no build dela (`RN-IDF-SOBRE-005`).
- **FAQ com o Accordion** que a landing já usa: no web, `<details>`; nos apps, lista expansível nativa (Compose e `DisclosureGroup`), como o README do componente passa a dizer.
- **A confirmar:** fim do FAQ ("Pergunte ao assistente" e e-mail de suporte, IDF-P-19), FAQ dentro do app (IDF-P-20) e ferramenta de licenças por plataforma (IDF-P-21).

Visão do módulo, rastreabilidade e pontos a confirmar: [`identidade-e-familia.md`](../../../identidade-e-familia.md).

## Critério para aprovar

- Todos os componentes acima estão em `design-system/componentes/3-aprovado/` (o Accordion volta à revisão pela extensão aos apps).
- Os estados cobrem os requisitos citados, nos temas claro e escuro e nos quatro tamanhos de tela.
- Os pontos "a confirmar" desta tela em `identidade-e-familia.md` foram decididos ou aceitos como estão.
