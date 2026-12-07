---
id: DESIGN-README
status: aprovado
deriva_de: [AGENTS.md, 00-visao, 01-requisitos-funcionais, 02-requisitos-nao-funcionais/01-sistema/usabilidade-e-acessibilidade]
afeta: [app-android, app-ios, web-app, web-admin-app, landing-page]
atualizado: 2026-12-07
aprovado_em: 2026-12-07   # revisão do responsável (iteração 07)
---

# 05-design

Experiência e interface do My Family Pal (`my-family-pal.com`): design system, marca, fluxos, protótipos e design conversacional do assistente.

Nível 4 da hierarquia (apoio transversal): o design **dá forma** aos requisitos de `01`/`02` e às decisões de `03`; não cria regra de negócio. Se uma tela exigir comportamento novo, registre-o primeiro no requisito correspondente.

## Estrutura

```
05-design/
├── README.md                      este arquivo
├── design-system/                 tokens, componentes, adaptatividade, plataformas
│   ├── README.md                  índice, regras de cor, contraste, tipografia
│   ├── tokens/                    tokens.json (fonte única, DTCG) e tokens.css (--mfp-*)
│   ├── componentes/               23 componentes (README + preview.html) e mfp-components.css
│   ├── adaptatividade.md          tema escuro, tablets, foldables, orientação, escala de fonte
│   ├── plataformas.md             Android minSdk 30, iOS 26, web; ícones, fontes, splash
│   ├── referencia-visual.html     página de referência da paleta
│   └── referencias/               fotos que originaram a paleta
├── marca/                         nome, domínio, tom de voz, capa e símbolo provisório
├── fluxos-e-wireframes/           fluxos de tela (entrada, convite, aceite) com componentes e requisitos
├── conversa-com-assistente/       princípios de UX conversacional do assistente
├── prototipos/                    protótipos navegáveis (HTML)
│   ├── 0-prototipo-inicial/       10 telas da primeira iteração (cores antigas) + _runtime/
│   └── 1-auth-e-convite/          entrada, família, adicionar membro, compartilhar, aceitar convite, menor
└── backup-claude-artifacts/       cópia de segurança dos artefatos do Claude (não editar)
```

| Pasta | Recebe | Não recebe |
|---|---|---|
| [`design-system/`](design-system/README.md) | Tokens, componentes, padrões de layout e de plataforma | Telas específicas de um fluxo |
| [`marca/`](marca/README.md) | Nome, domínio, logotipo, ícone, tom de voz | Cores e tipografia de interface (ficam no design system) |
| [`fluxos-e-wireframes/`](fluxos-e-wireframes/README.md) | Sequência de telas, estados e componentes por fluxo, com o requisito de origem | Regras de negócio (ficam em `01`) |
| [`conversa-com-assistente/`](conversa-com-assistente/README.md) | Princípios, estados e redação da conversa | Catálogo de ferramentas e regras de confirmação (ficam em `01-requisitos-funcionais/04-assistente-ia`) |
| [`prototipos/`](prototipos/README.md) | Protótipos navegáveis por iteração (`N-nome/`) | Código de produção |
| [`backup-claude-artifacts/`](backup-claude-artifacts/README.md) | Cópia datada dos artefatos do Claude | Edições: é histórico; a versão viva está em `design-system/` |

## Como o design acompanha as etapas

| Etapa (ver `AGENTS.md`) | Artefato de design |
|---|---|
| Requisitos (`01`) | Fluxo em `fluxos-e-wireframes/` e protótipo em `prototipos/`, citando os `RF-*` |
| Arquitetura (`03`) | ADRs de design system (ADR-0025 a ADR-0029) |
| Componentes (`04` / `codigo/`) | Tokens gerados e componentes do catálogo implementados em cada app |
| Qualidade (`06`) | Checklist de adaptatividade e contraste ([`design-system/adaptatividade.md`](design-system/adaptatividade.md#8-checklist-de-verificação-por-tela)) |

## Cores

A paleta, os tokens, as regras de uso e a tabela de contraste estão em [`design-system/README.md`](design-system/README.md).
