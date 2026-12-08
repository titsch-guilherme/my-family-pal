---
id: RN-LND-IDIOMA
status: proposto
deriva_de: [01-requisitos-funcionais/06-landing-page/capacidades/idioma-e-regiao]
afeta: [landing-page, web-app]
atualizado: 2026-12-08
---

# regras-de-negocio — idioma-e-regiao

## Regras

| ID | Regra | Origem | Requisitos |
|---|---|---|---|
| RN-LND-IDIOMA-001 | Idiomas da landing: en-US (padrão) e pt-BR. Navegador com outro idioma recebe en-US. | (decidido em 2026-12-07, PQ-147); [sugestão LND-P-12] | RF-LND-IDIOMA-001, RF-LND-IDIOMA-002 |
| RN-LND-IDIOMA-002 | Cada página tem um endereço por idioma: en-US sem prefixo (ex.: `/recursos/`) e pt-BR com prefixo `/pt-br/` (ex.: `/pt-br/recursos/`). Os nomes atuais das rotas (`/recursos/`, `/privacidade/`, `/termos/`, `/excluir-conta/`) são provisórios até a PQ-233 decidir se os caminhos são traduzidos por idioma. | [sugestão LND-P-02] | RF-LND-IDIOMA-004 |
| RN-LND-IDIOMA-003 | Cada versão indica as outras com `hreflang` (en-US, pt-BR e `x-default` apontando para en-US), tem endereço canônico próprio no domínio principal e entra no sitemap. Rotas reservadas (`/invite/`, `/app`, `/api`, `/agent`, `/.well-known/`) não têm versão por idioma. | `RNF-LANDING-I18N-001`; `RNF-LANDING-SEO-001`; ADR-0003 | RF-LND-IDIOMA-004 |
| RN-LND-IDIOMA-004 | Não há redirecionamento automático pelo idioma do navegador: o endereço manda no idioma da página. Na raiz sem idioma, se o navegador prefere português e não há escolha salva, a página mostra uma sugestão discreta de trocar, que pode ser dispensada. A única exceção é a escolha manual salva (`RN-LND-IDIOMA-005`): com ela, um endereço sem idioma leva à versão escolhida. | [sugestão LND-P-02] | RF-LND-IDIOMA-002 |
| RN-LND-IDIOMA-005 | A escolha manual de idioma é lembrada no navegador como preferência essencial (sem depender do consentimento de cookies, `RN-LND-COOKIES-001`) e tem prioridade sobre o idioma do navegador. Dispensar a sugestão também é lembrado. | [sugestão LND-P-02] | RF-LND-IDIOMA-002, RF-LND-IDIOMA-003 |
| RN-LND-IDIOMA-006 | Trocar de idioma leva à mesma página no outro idioma, com a mesma âncora quando houver. As âncoras são iguais nos dois idiomas (`RN-LND-RECURSOS-002`). | pedido | RF-LND-IDIOMA-003 |
| RN-LND-IDIOMA-007 | "Entrar" e "Usar no navegador" passam ao `web-app` o idioma da página como idioma inicial; depois do login, prevalece a preferência do usuário (PQ-211). | [sugestão LND-P-02] | RF-LND-IDIOMA-005 |
| RN-LND-IDIOMA-008 | Datas e números seguem o formato do idioma da página (`RNF-I18N-003`); selos das lojas usam a versão oficial do idioma da página; nome do produto e logotipo não são traduzidos (PQ-004). | `RNF-I18N-003`; [sugestão LND-P-12] | RF-LND-IDIOMA-001, RF-LND-IDIOMA-006 |

## Mensagens ao usuário

| Situação | Mensagem (sugerida) |
|---|---|
| Sugestão de idioma (na página en-US, navegador em português) | "Ver em português?" com "Ver em português" e "Continuar em inglês" |
| Troca de idioma | "English (US)" / "Português (Brasil)" |
