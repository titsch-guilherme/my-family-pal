Feito para quem cuida da rotina da casa: alimentação, saúde e o assistente, num app calmo e quente. A paleta vem de uma cozinha de armários verde-sálvia com puxadores de latão e de uma árvore de abeto com bolas rosé.

## Fundamentos de conteúdo

- Escreva em português do Brasil, em frases curtas e no imperativo para ações: "Salvar metas", "Convidar para a família".
- Trate a pessoa por "você". Fale de comida, treino e horários pelo nome que a família usa: "Jantar", "Treino A", "Meta de proteína".
- Não use emoji como ornamento. Estados levam sempre uma palavra: "Aceito", "Pendente", "Falhou".
- Números levam a unidade: "620 kcal", "28 g de proteína".

## Fundamentos visuais

- **Cor.** Use sempre os papéis semânticos (`bg-app`, `text-primary`, `action-primary-bg`), nunca os tons brutos (`salvia-700`). É assim que o tema escuro funciona sem retrabalho.
- **Ações.** O rosé é a cor das ações primárias: `action-primary-bg` nos botões, com texto `action-primary-fg`; `action-secondary-bg` e `action-secondary-fg` nas ações de apoio. Use um botão primário por vista.
- **Marca.** A sálvia escura é a cor da marca: `bg-brand` em faixas, com texto `text-on-brand`. Os tons `salvia-400` a `salvia-500` são só para ilustração e elementos grandes; `salvia-500` tem 3,96:1 sobre branco e não serve para texto.
- **Atenção.** O latão (amarelo) aparece só em situações de atenção: `warning-bg` e `warning-fg`. Não use latão em botões, enfeites ou nutrientes. Acompanhe sempre com texto.
- **Erro.** Use `danger-bg` e `danger-fg` (cereja). Não use o rosé para erro, porque ele é a cor das ações primárias.
- **Módulos.** Alimentação usa sálvia, Saúde usa porcelana, Assistente usa abeto. Mantenha o par `module-*-bg` e `module-*-fg` do mesmo módulo.
- **Nutrientes.** Proteína `macro-proteina` (sálvia), carboidrato `macro-carboidrato` (nogueira), gordura `macro-gordura` (porcelana). Escreva o nome e a porcentagem ao lado da barra.
- **Tipografia.** Títulos em Fraunces 600 (`display`, `h1`, `h2`, `h3`). Interface e leitura em DM Sans (`title`, `body`, `label`, `caption`). Campos de texto usam `body` (16px) para o iOS não dar zoom.
- **Espaço e forma.** Passos de 4px (`space-1` a `space-16`). Botões, avatares e selos em pílula (`radius-full`); cartões em `radius-lg`; faixas de marca em `radius-2xl`. Sombras só em elementos que sobem (`shadow-md`, `shadow-fab`).
- **Foco e toque.** Anel de foco de 2px em `border-focus`. Alvos de toque de pelo menos 44px.
- **Fundos.** `bg-app` é um creme quente, nunca branco puro; `bg-surface` é branco e separa cartões do fundo.
- **Movimento.** Transições de 120 a 200 ms, com curva `cubic-bezier(0.2, 0, 0, 1)`. Respeite `prefers-reduced-motion`.

## Iconografia

Não há ícones definidos ainda. Use traço de 2px com pontas arredondadas, na cor `text-secondary`, e `text-primary` para o item ativo. Ícones sozinhos levam sempre um rótulo ou texto alternativo.

## Fontes

DM Sans e Fraunces são open source (SIL OFL 1.1). Na web, carregue pelo Google Fonts. Nos apps Kotlin e Swift, empacote os arquivos TTF com o texto da licença.
