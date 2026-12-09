---
id: VAL-MOD-LND
status: rascunho
deriva_de: [01-requisitos-funcionais/06-landing-page, 06-qualidade/validacoes/README.md]
afeta: [06-qualidade/rastreabilidade/README.md]
atualizado: 2026-12-08
---

# Validações — 06-landing-page

Índice **gerado** por `validacao.py indice` (não edite à mão). Um registro por RF, na pasta da capacidade. Formato e processo: [`06-qualidade/validacoes`](../README.md).

Registros: 42 de 42 RFs; a revalidar: 0.

### `consentimento-de-cookies`

| RF | Título | Status de teste | Critérios cobertos | Última execução | Registro |
|---|---|---|---|---|---|
| RF-LND-COOKIES-001 | Aviso de cookies na primeira visita | em andamento | 3/3 | E1 2026-12-08 `e2b9264` Local macOS, Node 26, `pnpm --filter @mfp/landing-page test` (+ `@mfp/web-consent`): passou (landing-page) | [RF-LND-COOKIES-001.md](consentimento-de-cookies/RF-LND-COOKIES-001.md) |
| RF-LND-COOKIES-002 | Aceitar ou recusar com o mesmo esforço | em andamento | 4/4 | E1 2026-12-08 `e2b9264` Local macOS, Node 26, `pnpm --filter @mfp/landing-page test` (+ `@mfp/web-consent`): passou (landing-page) | [RF-LND-COOKIES-002.md](consentimento-de-cookies/RF-LND-COOKIES-002.md) |
| RF-LND-COOKIES-003 | Medição só depois do consentimento | em andamento | 3/3 | E1 2026-12-08 `e2b9264` Local macOS, Node 26, `pnpm --filter @mfp/landing-page test` (+ `@mfp/web-consent`): passou (landing-page) | [RF-LND-COOKIES-003.md](consentimento-de-cookies/RF-LND-COOKIES-003.md) |
| RF-LND-COOKIES-004 | Rever a escolha pelo rodapé | em andamento | 3/3 | E1 2026-12-08 `e2b9264` Local macOS, Node 26, `pnpm --filter @mfp/landing-page test` (+ `@mfp/web-consent`): passou (landing-page) | [RF-LND-COOKIES-004.md](consentimento-de-cookies/RF-LND-COOKIES-004.md) |
| RF-LND-COOKIES-005 | Escolha lembrada e renovada | em andamento | 3/6 | E1 2026-12-08 `e2b9264` Local macOS, Node 26, `pnpm --filter @mfp/landing-page test` (+ `@mfp/web-consent`): passou (landing-page) | [RF-LND-COOKIES-005.md](consentimento-de-cookies/RF-LND-COOKIES-005.md) |
| RF-LND-COOKIES-006 | Landing completa sem consentimento | em andamento | 1/1 | E1 2026-12-08 `e2b9264` Local macOS, Node 26, `pnpm --filter @mfp/landing-page test` (+ `@mfp/web-consent`): passou (landing-page) | [RF-LND-COOKIES-006.md](consentimento-de-cookies/RF-LND-COOKIES-006.md) |

### `conteudo-legal`

| RF | Título | Status de teste | Critérios cobertos | Última execução | Registro |
|---|---|---|---|---|---|
| RF-LND-LEGAL-001 | Política de privacidade pública | em andamento | 5/10 | E1 2026-12-08 `e2b9264` Local macOS, Node 26, `pnpm --filter @mfp/landing-page test` (+ `@mfp/web-consent`): passou (landing-page) | [RF-LND-LEGAL-001.md](conteudo-legal/RF-LND-LEGAL-001.md) |
| RF-LND-LEGAL-002 | Termos de uso públicos | em andamento | 2/4 | E1 2026-12-08 `e2b9264` Local macOS, Node 26, `pnpm --filter @mfp/landing-page test` (+ `@mfp/web-consent`): passou (landing-page) | [RF-LND-LEGAL-002.md](conteudo-legal/RF-LND-LEGAL-002.md) |
| RF-LND-LEGAL-003 | Versão e data de vigência dos textos legais | em andamento | 3/6 | E1 2026-12-08 `e2b9264` Local macOS, Node 26, `pnpm --filter @mfp/landing-page test` (+ `@mfp/web-consent`): passou (landing-page) | [RF-LND-LEGAL-003.md](conteudo-legal/RF-LND-LEGAL-003.md) |
| RF-LND-LEGAL-004 | Página pública de exclusão de conta | em andamento | 5/10 | E1 2026-12-08 `e2b9264` Local macOS, Node 26, `pnpm --filter @mfp/landing-page test` (+ `@mfp/web-consent`): passou (landing-page) | [RF-LND-LEGAL-004.md](conteudo-legal/RF-LND-LEGAL-004.md) |
| RF-LND-LEGAL-005 | Endereços legais estáveis para apps e lojas | em andamento | 3/6 | E1 2026-12-08 `e2b9264` Local macOS, Node 26, `pnpm --filter @mfp/landing-page test` (+ `@mfp/web-consent`): passou (landing-page) | [RF-LND-LEGAL-005.md](conteudo-legal/RF-LND-LEGAL-005.md) |

### `idioma-e-regiao`

| RF | Título | Status de teste | Critérios cobertos | Última execução | Registro |
|---|---|---|---|---|---|
| RF-LND-IDIOMA-001 | Todo o conteúdo em en-US e pt-BR | em andamento | 3/3 | E1 2026-12-08 `e2b9264` Local macOS, Node 26, `pnpm --filter @mfp/landing-page test` (+ `@mfp/web-consent`): passou (landing-page) | [RF-LND-IDIOMA-001.md](idioma-e-regiao/RF-LND-IDIOMA-001.md) |
| RF-LND-IDIOMA-002 | Idioma da primeira visita | em andamento | 5/5 | E1 2026-12-08 `e2b9264` Local macOS, Node 26, `pnpm --filter @mfp/landing-page test` (+ `@mfp/web-consent`): passou (landing-page) | [RF-LND-IDIOMA-002.md](idioma-e-regiao/RF-LND-IDIOMA-002.md) |
| RF-LND-IDIOMA-003 | Trocar o idioma na mesma página | em andamento | 3/3 | E1 2026-12-08 `e2b9264` Local macOS, Node 26, `pnpm --filter @mfp/landing-page test` (+ `@mfp/web-consent`): passou (landing-page) | [RF-LND-IDIOMA-003.md](idioma-e-regiao/RF-LND-IDIOMA-003.md) |
| RF-LND-IDIOMA-004 | Endereço por idioma e indicação aos buscadores | em andamento | 4/4 | E1 2026-12-08 `e2b9264` Local macOS, Node 26, `pnpm --filter @mfp/landing-page test` (+ `@mfp/web-consent`): passou (landing-page) | [RF-LND-IDIOMA-004.md](idioma-e-regiao/RF-LND-IDIOMA-004.md) |
| RF-LND-IDIOMA-005 | Idioma levado ao app | em andamento | 1/2 | E1 2026-12-08 `e2b9264` Local macOS, Node 26, `pnpm --filter @mfp/landing-page test` (+ `@mfp/web-consent`): passou (landing-page) | [RF-LND-IDIOMA-005.md](idioma-e-regiao/RF-LND-IDIOMA-005.md) |
| RF-LND-IDIOMA-006 | Selos das lojas e formatos por idioma | em andamento | 2/2 | E1 2026-12-08 `e2b9264` Local macOS, Node 26, `pnpm --filter @mfp/landing-page test` (+ `@mfp/web-consent`): passou (landing-page) | [RF-LND-IDIOMA-006.md](idioma-e-regiao/RF-LND-IDIOMA-006.md) |

### `lista-de-espera`

| RF | Título | Status de teste | Critérios cobertos | Última execução | Registro |
|---|---|---|---|---|---|
| RF-LND-ESPERA-001 | Modo lista de espera no lugar dos selos das lojas | em andamento | 3/3 | E1 2026-12-08 `e2b9264` Local macOS, Node 26, `pnpm --filter @mfp/landing-page test` (+ `@mfp/web-consent`): passou (landing-page) | [RF-LND-ESPERA-001.md](lista-de-espera/RF-LND-ESPERA-001.md) |
| RF-LND-ESPERA-002 | Inscrever o e-mail | em andamento | 5/5 | E1 2026-12-08 `e2b9264` Local macOS, Node 26, `pnpm --filter @mfp/landing-page test` (+ `@mfp/web-consent`): passou (landing-page) | [RF-LND-ESPERA-002.md](lista-de-espera/RF-LND-ESPERA-002.md) |
| RF-LND-ESPERA-003 | Informar o uso do e-mail e registrar o consentimento | em andamento | 3/3 | E1 2026-12-08 `e2b9264` Local macOS, Node 26, `pnpm --filter @mfp/landing-page test` (+ `@mfp/web-consent`): passou (landing-page) | [RF-LND-ESPERA-003.md](lista-de-espera/RF-LND-ESPERA-003.md) |
| RF-LND-ESPERA-004 | Confirmar o e-mail | em andamento | 3/3 | E1 2026-12-08 `e2b9264` Local macOS, Node 26, `pnpm --filter @mfp/landing-page test` (+ `@mfp/web-consent`): passou (landing-page) | [RF-LND-ESPERA-004.md](lista-de-espera/RF-LND-ESPERA-004.md) |
| RF-LND-ESPERA-005 | Sair da lista | em andamento | 2/2 | E1 2026-12-08 `e2b9264` Local macOS, Node 26, `pnpm --filter @mfp/landing-page test` (+ `@mfp/web-consent`): passou (landing-page) | [RF-LND-ESPERA-005.md](lista-de-espera/RF-LND-ESPERA-005.md) |
| RF-LND-ESPERA-006 | Fim do modo lista de espera e retenção da inscrição | em andamento | 4/4 | E1 2026-12-08 `e2b9264` Local macOS, Node 26, `pnpm --filter @mfp/landing-page test` (+ `@mfp/web-consent`): passou (landing-page) | [RF-LND-ESPERA-006.md](lista-de-espera/RF-LND-ESPERA-006.md) |

### `pagina-inicial`

| RF | Título | Status de teste | Critérios cobertos | Última execução | Registro |
|---|---|---|---|---|---|
| RF-LND-INICIO-001 | Cabeçalho: logotipo, navegação, idioma e "Entrar" | em andamento | 6/12 | E1 2026-12-08 `e2b9264` Local macOS, Node 26, `pnpm --filter @mfp/landing-page test` (+ `@mfp/web-consent`): passou (landing-page) | [RF-LND-INICIO-001.md](pagina-inicial/RF-LND-INICIO-001.md) |
| RF-LND-INICIO-002 | Proposta de valor e chamada principal (hero) | em andamento | 3/3 | E1 2026-12-08 `e2b9264` Local macOS, Node 26, `pnpm --filter @mfp/landing-page test` (+ `@mfp/web-consent`): passou (landing-page) | [RF-LND-INICIO-002.md](pagina-inicial/RF-LND-INICIO-002.md) |
| RF-LND-INICIO-003 | Obter o app conforme o dispositivo | em andamento | 7/14 | E1 2026-12-08 `e2b9264` Local macOS, Node 26, `pnpm --filter @mfp/landing-page test` (+ `@mfp/web-consent`): passou (landing-page) | [RF-LND-INICIO-003.md](pagina-inicial/RF-LND-INICIO-003.md) |
| RF-LND-INICIO-004 | Como funciona em 3 passos | em andamento | 3/3 | E1 2026-12-08 `e2b9264` Local macOS, Node 26, `pnpm --filter @mfp/landing-page test` (+ `@mfp/web-consent`): passou (landing-page) | [RF-LND-INICIO-004.md](pagina-inicial/RF-LND-INICIO-004.md) |
| RF-LND-INICIO-005 | Módulos do produto | em andamento | 4/4 | E1 2026-12-08 `e2b9264` Local macOS, Node 26, `pnpm --filter @mfp/landing-page test` (+ `@mfp/web-consent`): passou (landing-page) | [RF-LND-INICIO-005.md](pagina-inicial/RF-LND-INICIO-005.md) |
| RF-LND-INICIO-006 | Destaque do assistente AI Native | em andamento | 3/3 | E1 2026-12-08 `e2b9264` Local macOS, Node 26, `pnpm --filter @mfp/landing-page test` (+ `@mfp/web-consent`): passou (landing-page) | [RF-LND-INICIO-006.md](pagina-inicial/RF-LND-INICIO-006.md) |
| RF-LND-INICIO-007 | Privacidade e dependentes | em andamento | 2/2 | E1 2026-12-08 `e2b9264` Local macOS, Node 26, `pnpm --filter @mfp/landing-page test` (+ `@mfp/web-consent`): passou (landing-page) | [RF-LND-INICIO-007.md](pagina-inicial/RF-LND-INICIO-007.md) |
| RF-LND-INICIO-008 | Em breve: módulos futuros | em andamento | 3/3 | E1 2026-12-08 `e2b9264` Local macOS, Node 26, `pnpm --filter @mfp/landing-page test` (+ `@mfp/web-consent`): passou (landing-page) | [RF-LND-INICIO-008.md](pagina-inicial/RF-LND-INICIO-008.md) |
| RF-LND-INICIO-009 | Perguntas frequentes | em andamento | 3/3 | E1 2026-12-08 `e2b9264` Local macOS, Node 26, `pnpm --filter @mfp/landing-page test` (+ `@mfp/web-consent`): passou (landing-page) | [RF-LND-INICIO-009.md](pagina-inicial/RF-LND-INICIO-009.md) |
| RF-LND-INICIO-010 | Chamada final | em andamento | 2/2 | E1 2026-12-08 `e2b9264` Local macOS, Node 26, `pnpm --filter @mfp/landing-page test` (+ `@mfp/web-consent`): passou (landing-page) | [RF-LND-INICIO-010.md](pagina-inicial/RF-LND-INICIO-010.md) |
| RF-LND-INICIO-011 | Rodapé | em andamento | 3/3 | E1 2026-12-08 `e2b9264` Local macOS, Node 26, `pnpm --filter @mfp/landing-page test` (+ `@mfp/web-consent`): passou (landing-page) | [RF-LND-INICIO-011.md](pagina-inicial/RF-LND-INICIO-011.md) |

### `pagina-nao-encontrada`

| RF | Título | Status de teste | Critérios cobertos | Última execução | Registro |
|---|---|---|---|---|---|
| RF-LND-INEXISTENTE-001 | Página 404 própria com caminhos de volta | em andamento | 3/3 | E1 2026-12-08 `e2b9264` Local macOS, Node 26, `pnpm --filter @mfp/landing-page test` (+ `@mfp/web-consent`): passou (landing-page) | [RF-LND-INEXISTENTE-001.md](pagina-nao-encontrada/RF-LND-INEXISTENTE-001.md) |
| RF-LND-INEXISTENTE-002 | Endereços reservados não usam o 404 da landing | em andamento | 2/4 | E1 2026-12-08 `e2b9264` Local macOS, Node 26, `pnpm --filter @mfp/landing-page test` (+ `@mfp/web-consent`): passou (landing-page) | [RF-LND-INEXISTENTE-002.md](pagina-nao-encontrada/RF-LND-INEXISTENTE-002.md) |

### `recursos`

| RF | Título | Status de teste | Critérios cobertos | Última execução | Registro |
|---|---|---|---|---|---|
| RF-LND-RECURSOS-001 | Página de recursos com seções por módulo | em andamento | 3/3 | E1 2026-12-08 `e2b9264` Local macOS, Node 26, `pnpm --filter @mfp/landing-page test` (+ `@mfp/web-consent`): passou (landing-page) | [RF-LND-RECURSOS-001.md](recursos/RF-LND-RECURSOS-001.md) |
| RF-LND-RECURSOS-002 | Seção Família e convites | em andamento | 1/1 | E1 2026-12-08 `e2b9264` Local macOS, Node 26, `pnpm --filter @mfp/landing-page test` (+ `@mfp/web-consent`): passou (landing-page) | [RF-LND-RECURSOS-002.md](recursos/RF-LND-RECURSOS-002.md) |
| RF-LND-RECURSOS-003 | Seção Alimentação | em andamento | 3/3 | E1 2026-12-08 `e2b9264` Local macOS, Node 26, `pnpm --filter @mfp/landing-page test` (+ `@mfp/web-consent`): passou (landing-page) | [RF-LND-RECURSOS-003.md](recursos/RF-LND-RECURSOS-003.md) |
| RF-LND-RECURSOS-004 | Seção Saúde e exercícios | em andamento | 3/3 | E1 2026-12-08 `e2b9264` Local macOS, Node 26, `pnpm --filter @mfp/landing-page test` (+ `@mfp/web-consent`): passou (landing-page) | [RF-LND-RECURSOS-004.md](recursos/RF-LND-RECURSOS-004.md) |
| RF-LND-RECURSOS-005 | Seção Assistente | em andamento | 3/3 | E1 2026-12-08 `e2b9264` Local macOS, Node 26, `pnpm --filter @mfp/landing-page test` (+ `@mfp/web-consent`): passou (landing-page) | [RF-LND-RECURSOS-005.md](recursos/RF-LND-RECURSOS-005.md) |
| RF-LND-RECURSOS-006 | Chamada para obter o app no fim da página | em andamento | 2/4 | E1 2026-12-08 `e2b9264` Local macOS, Node 26, `pnpm --filter @mfp/landing-page test` (+ `@mfp/web-consent`): passou (landing-page) | [RF-LND-RECURSOS-006.md](recursos/RF-LND-RECURSOS-006.md) |
