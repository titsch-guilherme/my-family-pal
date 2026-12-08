---
id: DESIGN-BACKUP-ARTEFATOS
status: rascunho
deriva_de: [05-design/design-system/README, 05-design/_arquivo/0-prototipo-inicial]
afeta: []
atualizado: 2026-12-07
---

# backup-claude-artifacts

Cópia dos artefatos do Claude (claude.ai) usados no design do My Family Pal, tirada em 2026-12-07. A fonte de verdade continua sendo o artefato na plataforma; esta pasta serve de segurança e de histórico no repositório.

| Pasta | Artefato | Tipo | Conteúdo |
|---|---|---|---|
| [`prototipo-telas/`](prototipo-telas/) | "My Family Pal" (canvas de telas), atualizado em 2026-12-06 | Design | `canvas.json` com a posição das 10 telas e um arquivo `.dc.html` por tela (Login, Convite, Início, Assistente, Cardápio, Receitas, Alimento, Família, Saúde, Objetivo). |
| [`design-system/`](design-system/) | "My Family Pal" (design system), versão de 2026-12-07 | Design System | `tokens.json`, `README.md`, a capa e os componentes (Button, Badge, Field, MealCard, TabBar) com prévia e guia. |

## Observações

- O protótipo de telas ainda usa as cores antigas (verde `#2F6B4F` e afins). Ele **não** foi atualizado para a paleta nova do design system.
- Os arquivos `.dc.html` carregam um `support.js` que pertence ao tipo de artefato e não está nesta cópia. Para ver as telas funcionando, abra o artefato no Claude. Aqui ficam só as fontes das telas.
- Os arquivos do próprio tipo de artefato (`artifact-type/`, `index.html`, `SKILL.md`) não foram copiados: são do Claude, não do projeto.
- Um terceiro artefato do Claude, "Untitled" (Design), estava vazio e ficou de fora.
- Para a versão em arquivos do design system (tokens em CSS e a página de referência), veja [`../../design-system/`](../../design-system/README.md).
