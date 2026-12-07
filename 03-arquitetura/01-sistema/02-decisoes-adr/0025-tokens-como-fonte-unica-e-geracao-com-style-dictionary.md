---
id: ADR-0025
status: aprovado
deriva_de: [05-design/design-system/README, 05-design/design-system/plataformas, 02-requisitos-nao-funcionais/01-sistema/manutenibilidade, 02-requisitos-nao-funcionais/01-sistema/usabilidade-e-acessibilidade]
afeta: [app-android, app-ios, web-app, web-admin-app, landing-page]
atualizado: 2026-12-07
aprovado_em: 2026-12-07   # revisão do responsável (iteração 07)
---

# ADR-0025 — Tokens como fonte única e geração para as plataformas com Style Dictionary

> **Estado na fundação de código (iteração 06):** o *build* com Style Dictionary **ainda não existe** (`codigo/pacotes/design-tokens` só tem README). Até ele existir, cada plataforma consome os tokens assim: web importa `tokens.css` (mantido à mão) via `@mfp/ui/styles.css`; Android tem os papéis transcritos de `tokens.json` em `:core:designsystem` (`MfpColorTokens.kt`, marcado "não edite à mão"); iOS os tem transcritos em `MFPDesignSystem/Tokens.swift` (sem asset catalog). A verificação de contraste no *build* também fica para quando o gerador existir. Detalhe: [`05-design/design-system/plataformas.md`](../../../05-design/design-system/plataformas.md#0-consumo-dos-tokens-no-código-estado-atual).

## Contexto

O design system tem tokens em `05-design/design-system/tokens/tokens.json` (formato W3C Design Tokens, DTCG) e uma cópia escrita à mão em `tokens.css`. Os apps nativos (Kotlin/Compose e Swift/SwiftUI) precisam das mesmas cores, tipografia, espaços, raios e temas claro/escuro. Copiar valores à mão em três linguagens gera divergência, e o contraste validado só vale se os valores forem idênticos em todo lugar. O design system já registrava "gerar código nativo com Style Dictionary" como questão em aberto.

## Decisão

`tokens.json` (DTCG) é a **fonte única**. Um *build* com **Style Dictionary** (v4+, que lê DTCG nativamente) gera, a cada mudança:

| Saída | Formato |
|---|---|
| Web | `tokens.css` (variáveis `--mfp-*`, temas por `prefers-color-scheme` e `data-theme`) e um módulo TypeScript com os valores (para JS/gráficos) |
| Android | `MfpTokens.kt`: objetos Kotlin com `Color`, `Dp`, `TextUnit`; `mfpLightColors`/`mfpDarkColors` (papéis semânticos) consumidos pelo `MaterialTheme` e pelo `MfpExtendedColors` |
| iOS | Asset catalog `MFPColors.xcassets` (um Color Set por papel, aparências *Any*/*Dark*) + `MFPTokens.swift` (espaços, raios, tamanhos, extensões `Color.mfp.*`) |

Regras:
- Ninguém edita arquivo gerado. Mudança de token = mudança no JSON + revisão de design.
- O *build* roda uma **verificação de contraste** dos pares semânticos (texto 4,5:1, UI 3:1, nos dois temas) e falha se algum par cair abaixo.
- A versão dos tokens segue SemVer (remoção ou renomeação de papel = versão maior).

## Alternativas consideradas

| Opção | Prós | Contras |
|---|---|---|
| **Style Dictionary** (escolhida) | Padrão de mercado, suporta DTCG, formatos customizáveis para Compose e Swift, roda em Node no CI | Formatos de Compose/Swift precisam de templates próprios |
| Cópia manual por plataforma | Nenhuma ferramenta | Divergência garantida; contraste deixa de ser verificável |
| Theo / Diez / Specify | — | Descontinuados ou pagos; menos adoção |
| Tokens Studio (Figma) como fonte | Bom para designers em Figma | O projeto não usa Figma hoje; a fonte ficaria fora do repositório |
| Script próprio (Python/Kotlin) | Controle total | Manutenção própria de algo que já existe |

## Consequências

- Mais fácil: tema escuro e novos papéis chegam iguais às três plataformas; contraste vira verificação automática.
- Mais difícil: precisa de um pacote/projeto de *build* de tokens e de templates para Kotlin e Swift.
- Componentes: `app-android` e `app-ios` deixam de declarar cores próprias; `web-app`, `web-admin-app` e `landing-page` importam o CSS gerado.
- Local no código (definido pelo coordenador em 2026-12-07, ADR-0030): configuração e templates em `codigo/pacotes/design-tokens/`, lendo a fonte `05-design/design-system/tokens/tokens.json`; a saída é gerada no *build* de cada app, sem cópia versionada.
- Até o *build* existir, `tokens.css` continua escrito à mão e conferido contra o JSON (todas as chaves do JSON têm variável CSS correspondente em 2026-12-07).
