---
id: ESP-DS-Composer-web-app
status: implementada   # a fazer | em implementação | implementada | a atualizar | obsoleta
prontidao: pronta   # gerado
responsavel: 
componente_ds: Composer
componente: web-app
deriva_de: [05-design/design-system/componentes/3-aprovado/Composer]
afeta: [web-app]
base: dce005b747ba1786
atualizado: 2026-12-23
---

# Composer · web-app

<!-- gerado:inicio -->
_Gerado por `11-especificacoes/_ferramentas/especificacao.py`. As seções numeradas são reescritas; escreva só em "Notas de implementação"._

## 1. Pronta para implementar?

| Verificação | Situação | Detalhe |
|---|---|---|
| Componente em `3-aprovado` | ✅ | etapa atual: 3-aprovado |
| Já existe no código | — | não |

## 2. O que implementar

- **Alvo:** `Composer` exportado por `@mfp/ui` ([README aprovado do componente](../../../05-design/design-system/componentes/3-aprovado/Composer/README.md), [preview](../../../05-design/design-system/componentes/3-aprovado/Composer/preview.html)).
- **Tokens e mapeamento por plataforma:** [plataformas.md](../../../05-design/design-system/plataformas.md); tamanhos e adaptatividade em [adaptatividade.md](../../../05-design/design-system/adaptatividade.md).
- **Arquivo sugerido:** `codigo/pacotes/ui-web/src/components.tsx`.

**Medidas do protótipo** (CSS do design system com os tokens resolvidos; a implementação usa os tokens da plataforma, com estes valores):

- `.mfp-composer`: gap 8px · padding 8px 16px max(8px, env(safe-area-inset-bottom))
- `.mfp-composer__suggestions`: gap 8px · padding 4px 0
- `.mfp-composer__bar`: gap 8px · min-height 52px · padding 4px 4px 4px 16px · border 1.5px solid var(--mfp-border-control) · border-radius 26px
- `.mfp-composer__input`: min-width 0 · min-height 42px · max-height 144px · padding 10px 0 · border 0 · font 400 16px/1.4 "DM Sans"
- `.mfp-composer__context`: gap 6px · font 500 12px/1.3 "DM Sans" · margin 0 · padding-inline 8px
- `.mfp-composer__placeholder`: font 400 16px/1.4 "DM Sans"
- `.mfp-composer__spark`: width 20px · height 20px
- `.mfp-composer` (min-width: 600px): padding-inline 24px

## 3. Quem depende

- **Telas:** Assistente, Inicio, InicioPainel, LandingInicio.
- **RFs:** RF-IA-CARDAPIO-001, RF-IA-CONVERSA-001, RF-IA-CONVERSA-004, RF-IA-CONVERSA-005, RF-IA-CONVERSA-006, RF-IA-CONVERSA-008, RF-IA-CONVERSA-009, RF-IA-CONVERSA-010, RF-IA-CONVERSA-011, RF-IA-CONVERSA-012, RF-IA-CONVERSA-013, RF-IA-CONVERSA-014, RF-IA-CONVERSA-015, RF-IA-CONVERSA-016, RF-IA-CONVERSA-017, RF-IA-CONVERSA-018, RF-IA-LIMITES-001, RF-IA-LIMITES-004, RF-IA-LIMITES-005, RF-IA-LIMITES-010, RF-IA-LIMITES-011, RF-IA-LIMITES-013, RF-IA-LIMITES-014, RF-IA-LIMITES-015, RF-IA-PLANOS-001, RF-IA-RECEITA-001, RF-IA-REGISTRO-001, RF-IA-TREINO-001, RF-IA-TREINO-002, RF-IA-TREINO-003, RF-IA-TREINO-004, RF-IA-TREINO-005, RF-IA-TREINO-006, RF-IA-TREINO-007, RF-IA-TREINO-008, RF-INI-ATALHO-001, RF-INI-ATALHO-003, RF-INI-PAINEL-001, RF-INI-PAINEL-002, RF-INI-PAINEL-003, RF-INI-PAINEL-004, RF-INI-PAINEL-005, RF-INI-PAINEL-006, RF-INI-PAINEL-007, RF-INI-PAINEL-008, RF-INI-PAINEL-009, RF-INI-PAINEL-010, RF-INI-PAINEL-011, RF-INI-PAINEL-012, RF-INI-PASSOS-001, RF-INI-PASSOS-002, RF-INI-PASSOS-003, RF-INI-PASSOS-004, RF-INI-RESUMO-001, RF-INI-RESUMO-002, RF-INI-RESUMO-003, RF-INI-RESUMO-004, RF-INI-RESUMO-005, RF-INI-RESUMO-006, RF-INI-RESUMO-007, RF-INI-RESUMO-008, RF-LND-COOKIES-001, RF-LND-COOKIES-002, RF-LND-COOKIES-003, RF-LND-COOKIES-004, RF-LND-COOKIES-005, RF-LND-COOKIES-006, RF-LND-ESPERA-001, RF-LND-ESPERA-002, RF-LND-ESPERA-003, RF-LND-IDIOMA-001, RF-LND-IDIOMA-002, RF-LND-IDIOMA-003, RF-LND-IDIOMA-004, RF-LND-IDIOMA-005, RF-LND-IDIOMA-006, RF-LND-INICIO-001, RF-LND-INICIO-002, RF-LND-INICIO-003, RF-LND-INICIO-004, RF-LND-INICIO-005, RF-LND-INICIO-006, RF-LND-INICIO-007, RF-LND-INICIO-008, RF-LND-INICIO-009, RF-LND-INICIO-010, RF-LND-INICIO-011. As specs de tela desses RFs em `web-app` esperam este componente pronto (ou fazem um stub local temporário, registrado nas notas).

## 4. Verificação

- Todas as variantes, estados (padrão, foco, desabilitado, erro quando houver) e temas claro e escuro do README; alvo de toque e contraste (RNF-USAB-001, RNF-USAB-003).
- Teste de componente ou preview com captura no PR (unidade e componente (Vitest + Testing Library) em `tests/`).
- `pnpm --filter "./apps/web-app/**" run "/^(typecheck|test|lint)$/"` (em `codigo/`).

## 5. Base desta spec

| Tipo | Artefato | Hash |
|---|---|---|
| Componente | `Composer` | `87b07821f778a31d` |
<!-- gerado:fim -->

## Notas de implementação

<!-- manual:inicio -->
- `codigo/pacotes/ui-web/src/conversation.tsx`. Os botões de foto e de ditado entram por `leading` e `trailing`, quando esses requisitos forem feitos.
- Os ícones seguem o protótipo aprovado da tela `Assistente` (seta para a direita; "Parar" preenchido), mais novo que o README do componente (seta para cima; "Parar" com contorno).
- "Enviar" e "Parar" são o mesmo botão, para o foco não se perder na troca.
- A variante `--entry` continua na tela Início (`HomePage.tsx`), com o `Link` do roteador.
<!-- manual:fim -->

## Histórico

| Data | Evento | Detalhe |
|---|---|---|
| 2026-12-08 | criada | gerada a partir do componente do design system |
| 2026-12-23 | status a fazer → implementada |  |
