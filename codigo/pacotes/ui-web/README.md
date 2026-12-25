---
id: CODIGO-PACOTES-UI-WEB
status: rascunho
deriva_de: [codigo/README, ADR-0030, ADR-0025, ADR-0026, ADR-0028, 05-design/design-system/componentes]
afeta: [web-app, web-admin-app, landing-page]
atualizado: 2026-12-07
---

# ui-web — `@mfp/ui`

Biblioteca React do design system web: `ThemeProvider` (claro/escuro), classes de largura de janela (ADR-0028) e componentes finos sobre as classes `mfp-*`. Contrato visual e de acessibilidade de cada componente: `05-design/design-system/componentes/<Nome>/README.md`.

## Estilos sem duplicar a fonte

`@mfp/ui/styles.css` **não copia** tokens nem componentes: faz `@import` de `05-design/design-system/tokens/tokens.css` e `05-design/design-system/componentes/mfp-components.css` (fontes únicas, ADR-0025/0026). Importe uma vez no app hospedeiro:

```ts
import '@mfp/ui/styles.css';
```

- webpack (web-app): `css-loader` resolve os `@import` relativos.
- Vite (web-admin-app, landing-page): os arquivos estão fora de `codigo/`, então inclua a raiz do repositório em `server.fs.allow` no dev server.
- Quando o gerador de `@mfp/design-tokens` (Style Dictionary) existir, o primeiro `@import` passa a apontar para o CSS gerado; a API não muda.
- Remotes do web-app **não** importam o CSS no `./Module` (o shell já carregou); só na página standalone.

## API — `@mfp/ui`

| Export | Papel |
|---|---|
| `ThemeProvider({ defaultMode? = 'system', target?, onModeChange? })` | `system` remove `data-theme` (vale `prefers-color-scheme` de tokens.css); `light`/`dark` fixa `data-theme` em `<html>` (ou `target`). Não persiste a escolha |
| `useTheme(): { mode, scheme, setMode }` | `scheme` = esquema efetivo (`light`/`dark`) |
| `getWindowSizeClass(width)`, `useWindowSizeClass()`, `WINDOW_SIZE_BREAKPOINTS` | `compact` < 600 ≤ `medium` < 840 ≤ `expanded` < 1200 ≤ `large` < 1600 ≤ `xlarge` |
| `Button({ variant? = 'primary' \| 'secondary' \| 'outline' \| 'text' \| 'danger', size? = 'md' \| 'sm' \| 'lg', block?, busy?, icon?, ...button })` | `mfp-button`; `type="button"` por padrão; `busy` → `aria-busy` |
| `Card({ variant? = 'outlined' \| 'filled' \| 'elevated' \| 'brand', overline?, title?, actions?, as? = 'section' })` | `mfp-card` com `__overline`, `__title`, `__body`, `__actions` |
| `EmptyState({ title, body?, illustration?, tone?: 'alimentacao' \| 'saude' \| 'assistente' \| 'success' \| 'danger', actions? })` | `mfp-empty-state` |
| `Chat`, `ChatBubble({ from, authorLabel?, streaming?, meta? })`, `ChatStatus`, `ChatResult` | `mfp-chat*`. Texto em `children` vira parágrafos, listas e negrito; link e HTML ficam como caracteres |
| `ConfirmCard({ header, title, details? \| changes?, consequence?, actor, destructive?, resolved?, actions })` | `mfp-confirm-card`; textos da `PendingAction`, nunca do modelo |
| `ChatFeedback({ rating, labels, reasons, disabled?, failed?, onRate, onDetail })` | `mfp-chat-feedback`; "Ajudou" e "Não ajudou", com o painel de motivos e a opção, desmarcada, de enviar a conversa |
| `ProposalCard({ header, title, subtitle?, target?, items, total?, notice?, noticeEmphasis?, resolved?, actions })` | `mfp-proposal-card`; mostra tudo o que será salvo, com os textos da proposta, nunca do modelo |
| `WorkoutCoach({ variant, label, workout, progress, target?, leaveLabel, onLeave, steps?, exercise?, status?, values?, timer?, warning?, primary?, secondary?, more? })`, `WorkoutCoachCollapsed`, `WorkoutCoachStrip` | `mfp-workout-coach`; o treino em andamento dentro do assistente: painel, uma linha com o teclado aberto e a faixa de quem está fora do modo. Segurar "+" ou "−" repete |
| `ViewCard({ kind, header, title, subtitle?, badge?, target?, empty?, energy?, macros?, stats?, rows?, tags?, steps?, trend?, actions? })` | `mfp-view-card`; dados de uma consulta, com os números do serviço, nunca do modelo |
| `ModuleScene({ scene, still? })` | `mfp-module-scene`; cena decorativa de um módulo (`welcome`, `family`, `nutrition`, `health`, `tasks-calendar`, `assistant`) |
| `useModal(open, onClose, dismissible)` | foco preso, Esc e volta do foco para uma tela cheia por cima do app; devolve a `ref` do contêiner |
| `Composer({ value, onChange, onSend, responding?, onStop?, labels, context?, overLimit?, attachment?, waiting?, status?, … })` | `mfp-composer`; Enter envia, Shift+Enter quebra linha; "Enviar" vira "Parar" durante a resposta; `attachment` (foto) vai sem texto, e `waiting` segura o envio enquanto ela é preparada |

Próximos componentes seguem o índice de `05-design/design-system/componentes/README.md` (TopBar, ListItem, Avatar, Badge, TabBar/NavigationRail como componentes React etc.). O shell do web-app ainda usa as classes `mfp-tab-bar`/`mfp-nav-rail`/`mfp-list-item` diretamente.

Testes: `pnpm --filter @mfp/ui test` (tema, classes, classes de largura).
