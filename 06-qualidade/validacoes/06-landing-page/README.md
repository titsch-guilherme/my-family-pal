---
id: VAL-MOD-LND
status: rascunho
deriva_de: [01-requisitos-funcionais/06-landing-page, 06-qualidade/validacoes/README.md]
afeta: [06-qualidade/rastreabilidade/README.md]
atualizado: 2026-12-22
---

# Validações — 06-landing-page

Índice **gerado** por `validacao.py indice` (não edite à mão). Um registro por RF, na pasta da capacidade. Formato e processo: [`06-qualidade/validacoes`](../README.md).

Registros: 42 de 42 RFs; a revalidar: 40.

### `consentimento-de-cookies`

| RF | Título | Status de teste | Critérios cobertos | Última execução | Registro |
|---|---|---|---|---|---|
| RF-LND-COOKIES-001 | Aviso de cookies na primeira visita | em andamento ⚠ revalidar (6 artefato(s)) | 3/3 | E1 2026-12-08 `e2b9264` Local macOS, Node 26, `pnpm --filter @mfp/landing-page test` (+ `@mfp/web-consent`): passou (landing-page) | [RF-LND-COOKIES-001.md](consentimento-de-cookies/RF-LND-COOKIES-001.md) |
| RF-LND-COOKIES-002 | Aceitar ou recusar com o mesmo esforço | em andamento ⚠ revalidar (6 artefato(s)) | 4/4 | E1 2026-12-08 `e2b9264` Local macOS, Node 26, `pnpm --filter @mfp/landing-page test` (+ `@mfp/web-consent`): passou (landing-page) | [RF-LND-COOKIES-002.md](consentimento-de-cookies/RF-LND-COOKIES-002.md) |
| RF-LND-COOKIES-003 | Medição só depois do consentimento | em andamento ⚠ revalidar (6 artefato(s)) | 3/3 | E1 2026-12-08 `e2b9264` Local macOS, Node 26, `pnpm --filter @mfp/landing-page test` (+ `@mfp/web-consent`): passou (landing-page) | [RF-LND-COOKIES-003.md](consentimento-de-cookies/RF-LND-COOKIES-003.md) |
| RF-LND-COOKIES-004 | Rever a escolha pelo rodapé | em andamento ⚠ revalidar (6 artefato(s)) | 3/3 | E1 2026-12-08 `e2b9264` Local macOS, Node 26, `pnpm --filter @mfp/landing-page test` (+ `@mfp/web-consent`): passou (landing-page) | [RF-LND-COOKIES-004.md](consentimento-de-cookies/RF-LND-COOKIES-004.md) |
| RF-LND-COOKIES-005 | Escolha lembrada e renovada | automatizado ⚠ revalidar (7 artefato(s)) | 6/6 | E2 2026-12-09 `8996395` Local macOS: Vitest (web-app e pacotes), Gradle JVM (Android), swift test (iOS): passou | [RF-LND-COOKIES-005.md](consentimento-de-cookies/RF-LND-COOKIES-005.md) |
| RF-LND-COOKIES-006 | Landing completa sem consentimento | em andamento ⚠ revalidar (6 artefato(s)) | 1/1 | E1 2026-12-08 `e2b9264` Local macOS, Node 26, `pnpm --filter @mfp/landing-page test` (+ `@mfp/web-consent`): passou (landing-page) | [RF-LND-COOKIES-006.md](consentimento-de-cookies/RF-LND-COOKIES-006.md) |

### `conteudo-legal`

| RF | Título | Status de teste | Critérios cobertos | Última execução | Registro |
|---|---|---|---|---|---|
| RF-LND-LEGAL-001 | Política de privacidade pública | automatizado ⚠ revalidar (3 artefato(s)) | 20/20 | E2 2026-12-09 `8996395` Local macOS: Vitest (web-app e pacotes), Gradle JVM (Android), swift test (iOS): passou | [RF-LND-LEGAL-001.md](conteudo-legal/RF-LND-LEGAL-001.md) |
| RF-LND-LEGAL-002 | Termos de uso públicos | automatizado ⚠ revalidar (3 artefato(s)) | 9/9 | E2 2026-12-09 `8996395` Local macOS: Vitest (web-app e pacotes), Gradle JVM (Android), swift test (iOS): passou | [RF-LND-LEGAL-002.md](conteudo-legal/RF-LND-LEGAL-002.md) |
| RF-LND-LEGAL-003 | Versão e data de vigência dos textos legais | em andamento | 6/6 | E2 2026-12-09 `35f1225` Local macOS, Node 26, `pnpm --filter @mfp/servico-identidade-familia-command test`: passou (id-fam) | [RF-LND-LEGAL-003.md](conteudo-legal/RF-LND-LEGAL-003.md) |
| RF-LND-LEGAL-004 | Página pública de exclusão de conta | automatizado ⚠ revalidar (4 artefato(s)) | 10/10 | E2 2026-12-09 `8996395` Local macOS: Vitest (web-app e pacotes), Gradle JVM (Android), swift test (iOS): passou | [RF-LND-LEGAL-004.md](conteudo-legal/RF-LND-LEGAL-004.md) |
| RF-LND-LEGAL-005 | Endereços legais estáveis para apps e lojas | automatizado ⚠ revalidar (5 artefato(s)) | 12/12 | E2 2026-12-09 `8996395` Local macOS: Vitest (web-app e pacotes), Gradle JVM (Android), swift test (iOS): passou | [RF-LND-LEGAL-005.md](conteudo-legal/RF-LND-LEGAL-005.md) |

### `idioma-e-regiao`

| RF | Título | Status de teste | Critérios cobertos | Última execução | Registro |
|---|---|---|---|---|---|
| RF-LND-IDIOMA-001 | Todo o conteúdo em en-US e pt-BR | em andamento ⚠ revalidar (6 artefato(s)) | 3/3 | E1 2026-12-08 `e2b9264` Local macOS, Node 26, `pnpm --filter @mfp/landing-page test` (+ `@mfp/web-consent`): passou (landing-page) | [RF-LND-IDIOMA-001.md](idioma-e-regiao/RF-LND-IDIOMA-001.md) |
| RF-LND-IDIOMA-002 | Idioma da primeira visita | em andamento ⚠ revalidar (7 artefato(s)) | 5/5 | E1 2026-12-08 `e2b9264` Local macOS, Node 26, `pnpm --filter @mfp/landing-page test` (+ `@mfp/web-consent`): passou (landing-page) | [RF-LND-IDIOMA-002.md](idioma-e-regiao/RF-LND-IDIOMA-002.md) |
| RF-LND-IDIOMA-003 | Trocar o idioma na mesma página | em andamento ⚠ revalidar (6 artefato(s)) | 3/3 | E1 2026-12-08 `e2b9264` Local macOS, Node 26, `pnpm --filter @mfp/landing-page test` (+ `@mfp/web-consent`): passou (landing-page) | [RF-LND-IDIOMA-003.md](idioma-e-regiao/RF-LND-IDIOMA-003.md) |
| RF-LND-IDIOMA-004 | Endereço por idioma e indicação aos buscadores | em andamento ⚠ revalidar (7 artefato(s)) | 4/4 | E1 2026-12-08 `e2b9264` Local macOS, Node 26, `pnpm --filter @mfp/landing-page test` (+ `@mfp/web-consent`): passou (landing-page) | [RF-LND-IDIOMA-004.md](idioma-e-regiao/RF-LND-IDIOMA-004.md) |
| RF-LND-IDIOMA-005 | Idioma levado ao app | automatizado ⚠ revalidar (7 artefato(s)) | 2/2 | E2 2026-12-09 `8996395` Local macOS: Vitest (web-app e pacotes), Gradle JVM (Android), swift test (iOS): passou | [RF-LND-IDIOMA-005.md](idioma-e-regiao/RF-LND-IDIOMA-005.md) |
| RF-LND-IDIOMA-006 | Selos das lojas e formatos por idioma | em andamento ⚠ revalidar (6 artefato(s)) | 2/2 | E1 2026-12-08 `e2b9264` Local macOS, Node 26, `pnpm --filter @mfp/landing-page test` (+ `@mfp/web-consent`): passou (landing-page) | [RF-LND-IDIOMA-006.md](idioma-e-regiao/RF-LND-IDIOMA-006.md) |

### `lista-de-espera`

| RF | Título | Status de teste | Critérios cobertos | Última execução | Registro |
|---|---|---|---|---|---|
| RF-LND-ESPERA-001 | Modo lista de espera no lugar dos selos das lojas | em andamento ⚠ revalidar (8 artefato(s)) | 3/3 | E1 2026-12-08 `e2b9264` Local macOS, Node 26, `pnpm --filter @mfp/landing-page test` (+ `@mfp/web-consent`): passou (landing-page) | [RF-LND-ESPERA-001.md](lista-de-espera/RF-LND-ESPERA-001.md) |
| RF-LND-ESPERA-002 | Inscrever o e-mail | em andamento ⚠ revalidar (9 artefato(s)) | 8/8 | E2 2026-12-13 `d89dd74` Local macOS, Node 26, `pnpm --filter @mfp/servico-lista-de-espera-command test` (29 testes): passou (servico-lista-de-espera) | [RF-LND-ESPERA-002.md](lista-de-espera/RF-LND-ESPERA-002.md) |
| RF-LND-ESPERA-003 | Informar o uso do e-mail e registrar o consentimento | em andamento ⚠ revalidar (9 artefato(s)) | 4/4 | E2 2026-12-13 `d89dd74` Local macOS, Node 26, `pnpm --filter @mfp/servico-lista-de-espera-command test` (29 testes): passou (servico-lista-de-espera) | [RF-LND-ESPERA-003.md](lista-de-espera/RF-LND-ESPERA-003.md) |
| RF-LND-ESPERA-004 | Confirmar o e-mail | em andamento ⚠ revalidar (5 artefato(s)) | 6/6 | E2 2026-12-13 `d89dd74` Local macOS, Node 26, `pnpm --filter @mfp/servico-lista-de-espera-command test` (29 testes): passou (servico-lista-de-espera) | [RF-LND-ESPERA-004.md](lista-de-espera/RF-LND-ESPERA-004.md) |
| RF-LND-ESPERA-005 | Sair da lista | em andamento ⚠ revalidar (5 artefato(s)) | 4/4 | E2 2026-12-13 `d89dd74` Local macOS, Node 26, `pnpm --filter @mfp/servico-lista-de-espera-command test` (29 testes): passou (servico-lista-de-espera) | [RF-LND-ESPERA-005.md](lista-de-espera/RF-LND-ESPERA-005.md) |
| RF-LND-ESPERA-006 | Fim do modo lista de espera e retenção da inscrição | em andamento ⚠ revalidar (5 artefato(s)) | 5/5 | E2 2026-12-13 `d89dd74` Local macOS, Node 26, `pnpm --filter @mfp/servico-lista-de-espera-command test` (29 testes): passou (servico-lista-de-espera) | [RF-LND-ESPERA-006.md](lista-de-espera/RF-LND-ESPERA-006.md) |

### `pagina-inicial`

| RF | Título | Status de teste | Critérios cobertos | Última execução | Registro |
|---|---|---|---|---|---|
| RF-LND-INICIO-001 | Cabeçalho: logotipo, navegação, idioma e "Entrar" | automatizado ⚠ revalidar (7 artefato(s)) | 12/12 | E2 2026-12-09 `8996395` Local macOS: Vitest (web-app e pacotes), Gradle JVM (Android), swift test (iOS): passou | [RF-LND-INICIO-001.md](pagina-inicial/RF-LND-INICIO-001.md) |
| RF-LND-INICIO-002 | Proposta de valor e chamada principal (hero) | em andamento ⚠ revalidar (6 artefato(s)) | 3/3 | E1 2026-12-08 `e2b9264` Local macOS, Node 26, `pnpm --filter @mfp/landing-page test` (+ `@mfp/web-consent`): passou (landing-page) | [RF-LND-INICIO-002.md](pagina-inicial/RF-LND-INICIO-002.md) |
| RF-LND-INICIO-003 | Obter o app conforme o dispositivo | automatizado ⚠ revalidar (7 artefato(s)) | 14/14 | E2 2026-12-09 `8996395` Local macOS: Vitest (web-app e pacotes), Gradle JVM (Android), swift test (iOS): passou | [RF-LND-INICIO-003.md](pagina-inicial/RF-LND-INICIO-003.md) |
| RF-LND-INICIO-004 | Como funciona em 3 passos | em andamento ⚠ revalidar (6 artefato(s)) | 3/3 | E1 2026-12-08 `e2b9264` Local macOS, Node 26, `pnpm --filter @mfp/landing-page test` (+ `@mfp/web-consent`): passou (landing-page) | [RF-LND-INICIO-004.md](pagina-inicial/RF-LND-INICIO-004.md) |
| RF-LND-INICIO-005 | Módulos do produto | em andamento ⚠ revalidar (6 artefato(s)) | 4/4 | E1 2026-12-08 `e2b9264` Local macOS, Node 26, `pnpm --filter @mfp/landing-page test` (+ `@mfp/web-consent`): passou (landing-page) | [RF-LND-INICIO-005.md](pagina-inicial/RF-LND-INICIO-005.md) |
| RF-LND-INICIO-006 | Destaque do assistente AI Native | em andamento ⚠ revalidar (6 artefato(s)) | 3/3 | E1 2026-12-08 `e2b9264` Local macOS, Node 26, `pnpm --filter @mfp/landing-page test` (+ `@mfp/web-consent`): passou (landing-page) | [RF-LND-INICIO-006.md](pagina-inicial/RF-LND-INICIO-006.md) |
| RF-LND-INICIO-007 | Privacidade e dependentes | em andamento ⚠ revalidar (6 artefato(s)) | 2/2 | E1 2026-12-08 `e2b9264` Local macOS, Node 26, `pnpm --filter @mfp/landing-page test` (+ `@mfp/web-consent`): passou (landing-page) | [RF-LND-INICIO-007.md](pagina-inicial/RF-LND-INICIO-007.md) |
| RF-LND-INICIO-008 | Em breve: módulos futuros | em andamento ⚠ revalidar (7 artefato(s)) | 3/3 | E1 2026-12-08 `e2b9264` Local macOS, Node 26, `pnpm --filter @mfp/landing-page test` (+ `@mfp/web-consent`): passou (landing-page) | [RF-LND-INICIO-008.md](pagina-inicial/RF-LND-INICIO-008.md) |
| RF-LND-INICIO-009 | Perguntas frequentes | em andamento ⚠ revalidar (7 artefato(s)) | 3/3 | E1 2026-12-08 `e2b9264` Local macOS, Node 26, `pnpm --filter @mfp/landing-page test` (+ `@mfp/web-consent`): passou (landing-page) | [RF-LND-INICIO-009.md](pagina-inicial/RF-LND-INICIO-009.md) |
| RF-LND-INICIO-010 | Chamada final | em andamento ⚠ revalidar (6 artefato(s)) | 2/2 | E1 2026-12-08 `e2b9264` Local macOS, Node 26, `pnpm --filter @mfp/landing-page test` (+ `@mfp/web-consent`): passou (landing-page) | [RF-LND-INICIO-010.md](pagina-inicial/RF-LND-INICIO-010.md) |
| RF-LND-INICIO-011 | Rodapé | em andamento ⚠ revalidar (8 artefato(s)) | 3/3 | E1 2026-12-08 `e2b9264` Local macOS, Node 26, `pnpm --filter @mfp/landing-page test` (+ `@mfp/web-consent`): passou (landing-page) | [RF-LND-INICIO-011.md](pagina-inicial/RF-LND-INICIO-011.md) |

### `pagina-nao-encontrada`

| RF | Título | Status de teste | Critérios cobertos | Última execução | Registro |
|---|---|---|---|---|---|
| RF-LND-INEXISTENTE-001 | Página 404 própria com caminhos de volta | em andamento ⚠ revalidar (2 artefato(s)) | 3/3 | E1 2026-12-08 `e2b9264` Local macOS, Node 26, `pnpm --filter @mfp/landing-page test` (+ `@mfp/web-consent`): passou (landing-page) | [RF-LND-INEXISTENTE-001.md](pagina-nao-encontrada/RF-LND-INEXISTENTE-001.md) |
| RF-LND-INEXISTENTE-002 | Endereços reservados não usam o 404 da landing | em andamento | 3/4 | E2 2026-12-09 `8996395` Local macOS: Vitest (web-app e pacotes), Gradle JVM (Android), swift test (iOS): passou | [RF-LND-INEXISTENTE-002.md](pagina-nao-encontrada/RF-LND-INEXISTENTE-002.md) |

### `recursos`

| RF | Título | Status de teste | Critérios cobertos | Última execução | Registro |
|---|---|---|---|---|---|
| RF-LND-RECURSOS-001 | Página de recursos com seções por módulo | em andamento ⚠ revalidar (5 artefato(s)) | 3/3 | E1 2026-12-08 `e2b9264` Local macOS, Node 26, `pnpm --filter @mfp/landing-page test` (+ `@mfp/web-consent`): passou (landing-page) | [RF-LND-RECURSOS-001.md](recursos/RF-LND-RECURSOS-001.md) |
| RF-LND-RECURSOS-002 | Seção Família e convites | em andamento ⚠ revalidar (5 artefato(s)) | 1/1 | E1 2026-12-08 `e2b9264` Local macOS, Node 26, `pnpm --filter @mfp/landing-page test` (+ `@mfp/web-consent`): passou (landing-page) | [RF-LND-RECURSOS-002.md](recursos/RF-LND-RECURSOS-002.md) |
| RF-LND-RECURSOS-003 | Seção Alimentação | em andamento ⚠ revalidar (5 artefato(s)) | 3/3 | E1 2026-12-08 `e2b9264` Local macOS, Node 26, `pnpm --filter @mfp/landing-page test` (+ `@mfp/web-consent`): passou (landing-page) | [RF-LND-RECURSOS-003.md](recursos/RF-LND-RECURSOS-003.md) |
| RF-LND-RECURSOS-004 | Seção Saúde e exercícios | em andamento ⚠ revalidar (5 artefato(s)) | 3/3 | E1 2026-12-08 `e2b9264` Local macOS, Node 26, `pnpm --filter @mfp/landing-page test` (+ `@mfp/web-consent`): passou (landing-page) | [RF-LND-RECURSOS-004.md](recursos/RF-LND-RECURSOS-004.md) |
| RF-LND-RECURSOS-005 | Seção Assistente | em andamento ⚠ revalidar (5 artefato(s)) | 3/3 | E1 2026-12-08 `e2b9264` Local macOS, Node 26, `pnpm --filter @mfp/landing-page test` (+ `@mfp/web-consent`): passou (landing-page) | [RF-LND-RECURSOS-005.md](recursos/RF-LND-RECURSOS-005.md) |
| RF-LND-RECURSOS-006 | Chamada para obter o app no fim da página | automatizado ⚠ revalidar (5 artefato(s)) | 4/4 | E2 2026-12-09 `8996395` Local macOS: Vitest (web-app e pacotes), Gradle JVM (Android), swift test (iOS): passou | [RF-LND-RECURSOS-006.md](recursos/RF-LND-RECURSOS-006.md) |
