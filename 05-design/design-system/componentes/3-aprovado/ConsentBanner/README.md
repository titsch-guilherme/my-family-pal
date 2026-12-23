---
id: DS-COMP-CONSENTBANNER
status: aprovado
deriva_de: [03-arquitetura/01-sistema/02-decisoes-adr/0012-monitoramento-mobile-e-web.md, 02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade]
afeta: [landing-page, web-app, web-admin-app]
atualizado: 2026-12-09
aprovado_em: 2026-12-09
---

# ConsentBanner

Aviso de consentimento de cookies/analytics dos **frontends web** (`landing-page`, `web-app`, `web-admin-app`) para o **Google Analytics 4 (GA4)**, decisão do responsável de 2026-12-07 (observabilidade). **Especificação de design em status `proposto`**; o texto jurídico (política de cookies e privacidade) é parte de PQ-051 e fica para o responsável aprovar. Não se aplica aos apps nativos (não há GA4 neles nesta decisão).

Prévia simples: [`preview.html`](preview.html), usando só classes existentes (`mfp-banner`, `mfp-button`, `mfp-link`, `mfp-sheet`/`mfp-dialog` quando em modo preferências).

## Comportamento

| Regra | Diretriz |
|---|---|
| Quando aparece | Na primeira visita (e quando a política muda), antes de carregar qualquer script do GA4. Sem escolha registrada, **nenhum** dado é enviado ao GA4. |
| Opções | Três ações de mesmo peso visual: **Aceitar**, **Recusar**, **Preferências**. "Recusar" tem a mesma proeminência de "Aceitar" (sem padrão enganoso). Nada vem pré-marcado em Preferências. |
| Categorias | **Necessários** (sempre ativo, sem GA4) e **Análise (Google Analytics)** (opcional). |
| Persistência | A escolha é guardada e pode ser **mudada a qualquer momento** por um link "Preferências de cookies" no rodapé (landing e web-app) ou nas configurações. |
| Escopo | Cada frontend pede e guarda seu consentimento; o `web-admin-app` (uso interno) segue a mesma regra. |
| Idiomas | en-US e pt-BR ([`../../../internacionalizacao.md`](../../../internacionalizacao.md)). |

## Anatomia

O aviso não tranca a página (não é modal; o foco não fica preso) e **não cobre a chamada principal** dela. Na landing (`DEC-1040`): abaixo de 840 px ele abre o fluxo da página, acima do cabeçalho, e empurra o conteúdo para baixo; a partir de 840 px é um cartão fixo no canto inferior direito, com até `size-form-max` e no máximo 38% da largura da janela. O painel de preferências, aberto pelo rodapé, continua fixo na base. No `web-app` e no `web-admin-app`, o aviso segue fixo na base (`compact`: largura total; `medium`+: cartão de até `size-form-max`).

1. Título: "Cookies e análise de uso" / "Cookies and usage analytics".
2. Texto (proposta, **a confirmar**): "Usamos o Google Analytics para entender como o site é usado e melhorá-lo. Só ativamos se você aceitar. Saiba mais na Política de privacidade." / "We use Google Analytics to understand how the site is used and improve it. We only turn it on if you accept. Learn more in the Privacy Policy."
3. Ações: `mfp-button--secondary` Aceitar e `mfp-button--secondary` Recusar (mesmo peso, RF-LND-COOKIES-002), `mfp-button--text` Preferências (ordem de leitura: Recusar, Preferências, Aceitar, ou a ordem do idioma; mesma largura mínima).

## Acessibilidade

- `role="region"` com `aria-label` ("Consentimento de cookies"); anunciado sem roubar o foco; alcançável por teclado logo após o conteúdo inicial e fechável com a escolha (não só por "X").
- Contraste e alvo de toque mínimos do design system; texto legível com escala de fonte de 200%.
- Em Preferências, cada categoria é um interruptor/checkbox com descrição.

## Tema escuro e telas grandes

Usa os papéis semânticos do `Banner` (`bg-surface-raised` + borda no escuro). Em `expanded`+ fica como cartão no canto inferior (na landing, o direito), sem atravessar painéis de lista-detalhe.

## Mapeamento

| Plataforma | Implementação |
|---|---|
| Web (React) | Componente em `@mfp/ui` composto de `Banner` + `Button`; carrega o GA4 só depois do consentimento (Consent Mode com tudo negado por padrão). |
| Android / iOS | Não se aplica. |
