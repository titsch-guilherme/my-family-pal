---
id: ADR-0029
status: aprovado
deriva_de: [05-design/design-system/README, 05-design/_arquivo/backup-claude-artifacts/design-system/README, 05-design/design-system/plataformas]
afeta: [app-android, app-ios, web-app, web-admin-app, landing-page]
atualizado: 2026-12-07
aprovado_em: 2026-12-07   # revisão do responsável (iteração 07)
---

# ADR-0029 — Iconografia única (Lucide) e fontes empacotadas (DM Sans e Fraunces)

> **Estado na fundação de código (iteração 06):** nenhuma plataforma empacota as fontes ainda (Android e iOS caem na fonte do sistema; a web declara as famílias em `tokens.css`, mas não auto-hospeda os arquivos e cai na pilha de fallback) e os ícones Lucide não foram incorporados. A decisão continua pendente de implementação; ver [`05-design/design-system/plataformas.md`](../../../05-design/design-system/plataformas.md#0-consumo-dos-tokens-no-código-estado-atual).

## Contexto

O design system define DM Sans (interface) e Fraunces (títulos), ambas SIL OFL 1.1, e ícones de "traço de 2 px com pontas arredondadas", mas não havia conjunto de ícones escolhido. Os protótipos usam ícones nesse estilo desenhados à mão. As plataformas têm conjuntos próprios (Material Symbols, SF Symbols) com estilos diferentes, e SF Symbols só pode ser usado em plataformas Apple.

## Decisão

1. **Ícones de conteúdo: Lucide** (licença ISC) nas três plataformas, grade 24, traço 2 px (2,4 px no item ativo da navegação), cor herdada do texto. Distribuição: SVG → *Vector Drawables* (Android), *Symbol Image*/PDF vetorial no asset catalog (iOS), componentes React (`lucide-react`) ou SVG inline na web. Só os ícones usados entram no app.
2. **Affordances do sistema usam o ícone do sistema:** compartilhar, voltar, menus de contexto, alertas e folhas do sistema (Material no Android, SF Symbols no iOS).
3. **Fontes empacotadas** nos apps (DM Sans 400/500/700 e Fraunces 600, ou versões variáveis) e **auto-hospedadas** na web (WOFF2, subconjunto latino, `font-display: swap`). Sem *Downloadable Fonts* no Android nem Google Fonts em produção web. Licença OFL incluída e exibida em "Licenças".
4. Ícones de marca (Google no botão de login) seguem a diretriz do dono da marca e não são redesenhados.

## Alternativas consideradas

| Opção | Prós | Contras |
|---|---|---|
| **Lucide** (escolhida) | Mesmo estilo do protótipo; licença permissiva; disponível para web e convertível para nativo; ~1.500 ícones | Não é o conjunto "nativo" de nenhuma plataforma |
| Material Symbols Rounded | Nativo no Android; Apache 2.0; fonte variável (peso, preenchimento) | Estilo mais geométrico, diferente do protótipo; no iOS destoa |
| SF Symbols no iOS + Material no Android | Máximo de nativo | Dois estilos; SF Symbols proibido fora de plataformas Apple (web) |
| Ícones próprios | Identidade forte | Custo alto de desenho e manutenção |
| Google Fonts em tempo de execução (Downloadable Fonts / CDN) | App menor | Depende de rede/Play services; atraso e troca de fonte na primeira abertura; terceiro em produção web (privacidade) |

## Consequências

- Precisa de um passo de conversão SVG → Vector Drawable / asset catalog (pode entrar no mesmo *build* do ADR-0025).
- O app cresce algumas centenas de KB com as fontes; aceitável.
- Novos ícones são escolhidos do Lucide; se faltar algum, desenhar no mesmo estilo e registrar no catálogo de componentes.
