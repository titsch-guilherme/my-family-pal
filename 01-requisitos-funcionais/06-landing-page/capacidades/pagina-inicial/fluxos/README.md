---
id: FL-LND-INICIO
status: proposto
deriva_de: [01-requisitos-funcionais/06-landing-page/capacidades/pagina-inicial, 00-visao/personas-e-jornadas]
afeta: [landing-page, web-app]
atualizado: 2026-12-08
---

# fluxos — pagina-inicial

Fluxo de design correspondente: `05-design/fluxos/2-em-revisao/landing-page/01-visitante-ate-o-app/` (telas `LandingInicio`, `LandingRecursos` e, por fora da landing, a ficha da loja ou o `web-app`).

```mermaid
flowchart LR
  A[Visitante chega em my-family-pal.com] --> B{Aviso de cookies}
  B -->|aceita ou recusa| C[Página inicial]
  C --> D{Modo da landing}
  D -->|lançamento| E{Aparelho}
  E -->|Android| F[Google Play]
  E -->|iPhone ou iPad| G[App Store]
  E -->|computador| H[/app no navegador/]
  D -->|lista de espera| I[Inscrição por e-mail]
  C -->|Saiba mais| J[Recursos]
  J --> E
  C -->|Entrar| H
```

### FL-LND-INICIO-01 — Visitante até o app

- Ator principal: visitante.
- Requisitos: RF-LND-INICIO-001 a RF-LND-INICIO-011, RF-LND-COOKIES-001, RF-LND-IDIOMA-002.
- Pré-condições: landing publicada no modo lançamento.
- Gatilho: o visitante abre `https://my-family-pal.com/` (busca, indicação ou link).

**Caminho feliz**
1. A landing abre no idioma da primeira visita (`FL-LND-IDIOMA-01`) e mostra o aviso de cookies (`FL-LND-COOKIES-01`).
2. O visitante faz a escolha de cookies e o aviso fecha.
3. O visitante lê o hero e rola por "Como funciona", "Módulos" e "Assistente".
4. O visitante toca no selo da loja em destaque para o aparelho dele.
5. A ficha do My Family Pal abre na loja.

**Caminhos alternativos**
- A1: no passo 2, o visitante ignora o aviso: a página continua utilizável e a medição não é carregada (`RN-LND-COOKIES-003`).
- A2: no passo 3, o visitante toca em "Saiba mais" num módulo: vai para `/features/` na seção do módulo (`FL-LND-RECURSOS-01`) e, de lá, segue para o passo 4.
- A3: no passo 4, o visitante está num computador: toca em "Usar no navegador" e vai para `/app/`, onde o `web-app` mostra o login com Google (`RF-IDF-AUTH-009`).
- A4: no passo 4, o visitante prefere o navegador no celular: toca em "Usar no navegador" e segue como em A3.
- A5: no passo 3, o visitante troca o idioma: a mesma página abre no outro idioma, na mesma seção (`FL-LND-IDIOMA-02`).
- A6: a landing está no modo lista de espera: no passo 4, no lugar dos selos, o visitante se inscreve (`FL-LND-ESPERA-01`).
- A7: o visitante abre uma pergunta frequente sobre exclusão de conta: segue o link para `/delete-account/` (`FL-LND-LEGAL-02`).

**Erros**
- E1: no passo 4, a ficha da loja não está disponível no país do visitante: a loja mostra a indisponibilidade; a landing não trata esse caso e o visitante pode voltar e usar "Usar no navegador".
- E2: em A3, o `web-app` está fora do ar: o erro é tratado pelo `web-app`; a landing continua disponível (`RNF-LANDING-ESCAL-001`).

**Pós-condições**
- O visitante está na loja, no `web-app` ou inscrito na lista de espera. A landing não guardou nenhum dado pessoal, salvo a inscrição em A6.

### FL-LND-INICIO-02 — Usuário existente entra

- Ator principal: usuário existente.
- Requisitos: RF-LND-INICIO-001.
- Pré-condições: nenhuma.
- Gatilho: toca em "Entrar" no cabeçalho de qualquer página.

**Caminho feliz**
1. A landing leva a `/app/` do mesmo ambiente.
2. O `web-app` retoma a sessão ou mostra o login com Google (`RF-IDF-AUTH-009`).

**Caminhos alternativos**
- A1: o usuário está no celular com o app instalado: o "Entrar" abre o `web-app` no navegador (a landing não abre o app nativo); para usar o app, ele abre o app pelo ícone.

**Pós-condições**
- O usuário está no `web-app`; nada mudou na landing.
