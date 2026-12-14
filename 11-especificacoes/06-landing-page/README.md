---
id: ESP-LND
status: gerado
deriva_de: [01-requisitos-funcionais/06-landing-page, 10-revisoes-de-requisitos/06-landing-page]
afeta: [servico-identidade-familia, app-android, app-ios, web-app, landing-page]
atualizado: 2026-12-14
---

# Specs de implementação — 06-landing-page

_Gerado por `11-especificacoes/_ferramentas/especificacao.py gerar 06-landing-page`; não edite à mão. Ajustes de mapeamento em [`config.json`](config.json)._

**59 specs** em 42 RFs, **54 prontas** para implementar (58 a atualizar, 1 implementada).

**Filas por componente:** [`servico-identidade-familia`](_por-componente/servico-identidade-familia.md) · [`app-android`](_por-componente/app-android.md) · [`app-ios`](_por-componente/app-ios.md) · [`web-app`](_por-componente/web-app.md) · [`landing-page`](_por-componente/landing-page.md) · design system: [`00-design-system`](../00-design-system/README.md)

Legenda: `AF` a fazer, `EI` em implementação, `OK` implementada, `AT` a atualizar (base mudou depois de começar), `OB` obsoleta; ⛔ = bloqueada. Colunas: `id-fam` = `servico-identidade-familia`, `and` = `app-android`, `ios` = `app-ios`, `web` = `web-app`, `land` = `landing-page`.

| RF | Título | `id-fam` | `and` | `ios` | `web` | `land` |
|---|---|---|---|---|---|---|
| [RF-LND-COOKIES-001](consentimento-de-cookies/RF-LND-COOKIES-001/README.md) | Aviso de cookies na primeira visita |  |  |  |  | [AT](consentimento-de-cookies/RF-LND-COOKIES-001/landing-page.md) |
| [RF-LND-COOKIES-002](consentimento-de-cookies/RF-LND-COOKIES-002/README.md) | Aceitar ou recusar com o mesmo esforço |  |  |  |  | [AT](consentimento-de-cookies/RF-LND-COOKIES-002/landing-page.md) |
| [RF-LND-COOKIES-003](consentimento-de-cookies/RF-LND-COOKIES-003/README.md) | Medição só depois do consentimento |  |  |  |  | [AT](consentimento-de-cookies/RF-LND-COOKIES-003/landing-page.md) |
| [RF-LND-COOKIES-004](consentimento-de-cookies/RF-LND-COOKIES-004/README.md) | Rever a escolha pelo rodapé |  |  |  |  | [AT](consentimento-de-cookies/RF-LND-COOKIES-004/landing-page.md) |
| [RF-LND-COOKIES-005](consentimento-de-cookies/RF-LND-COOKIES-005/README.md) | Escolha lembrada e renovada |  |  |  | [AT](consentimento-de-cookies/RF-LND-COOKIES-005/web-app.md) | [AT](consentimento-de-cookies/RF-LND-COOKIES-005/landing-page.md) |
| [RF-LND-COOKIES-006](consentimento-de-cookies/RF-LND-COOKIES-006/README.md) | Landing completa sem consentimento |  |  |  |  | [AT](consentimento-de-cookies/RF-LND-COOKIES-006/landing-page.md) |
| [RF-LND-LEGAL-001](conteudo-legal/RF-LND-LEGAL-001/README.md) | Política de privacidade pública |  | [AT](conteudo-legal/RF-LND-LEGAL-001/app-android.md) | [AT](conteudo-legal/RF-LND-LEGAL-001/app-ios.md) | [AT](conteudo-legal/RF-LND-LEGAL-001/web-app.md) | [AT](conteudo-legal/RF-LND-LEGAL-001/landing-page.md) |
| [RF-LND-LEGAL-002](conteudo-legal/RF-LND-LEGAL-002/README.md) | Termos de uso públicos |  | [AT](conteudo-legal/RF-LND-LEGAL-002/app-android.md) | [AT](conteudo-legal/RF-LND-LEGAL-002/app-ios.md) | [AT](conteudo-legal/RF-LND-LEGAL-002/web-app.md) | [AT](conteudo-legal/RF-LND-LEGAL-002/landing-page.md) |
| [RF-LND-LEGAL-003](conteudo-legal/RF-LND-LEGAL-003/README.md) | Versão e data de vigência dos textos legais | [OK](conteudo-legal/RF-LND-LEGAL-003/servico-identidade-familia.md) |  |  |  | [AT](conteudo-legal/RF-LND-LEGAL-003/landing-page.md) |
| [RF-LND-LEGAL-004](conteudo-legal/RF-LND-LEGAL-004/README.md) | Página pública de exclusão de conta |  |  |  | [AT](conteudo-legal/RF-LND-LEGAL-004/web-app.md) | [AT](conteudo-legal/RF-LND-LEGAL-004/landing-page.md) |
| [RF-LND-LEGAL-005](conteudo-legal/RF-LND-LEGAL-005/README.md) | Endereços legais estáveis para apps e lojas |  | [AT](conteudo-legal/RF-LND-LEGAL-005/app-android.md) | [AT](conteudo-legal/RF-LND-LEGAL-005/app-ios.md) | [AT](conteudo-legal/RF-LND-LEGAL-005/web-app.md) | [AT](conteudo-legal/RF-LND-LEGAL-005/landing-page.md) |
| [RF-LND-IDIOMA-001](idioma-e-regiao/RF-LND-IDIOMA-001/README.md) | Todo o conteúdo em en-US e pt-BR |  |  |  |  | [AT](idioma-e-regiao/RF-LND-IDIOMA-001/landing-page.md) |
| [RF-LND-IDIOMA-002](idioma-e-regiao/RF-LND-IDIOMA-002/README.md) | Idioma da primeira visita |  |  |  |  | [AT](idioma-e-regiao/RF-LND-IDIOMA-002/landing-page.md) |
| [RF-LND-IDIOMA-003](idioma-e-regiao/RF-LND-IDIOMA-003/README.md) | Trocar o idioma na mesma página |  |  |  |  | [AT](idioma-e-regiao/RF-LND-IDIOMA-003/landing-page.md) |
| [RF-LND-IDIOMA-004](idioma-e-regiao/RF-LND-IDIOMA-004/README.md) | Endereço por idioma e indicação aos buscadores |  |  |  |  | [AT](idioma-e-regiao/RF-LND-IDIOMA-004/landing-page.md) |
| [RF-LND-IDIOMA-005](idioma-e-regiao/RF-LND-IDIOMA-005/README.md) | Idioma levado ao app |  |  |  | [AT](idioma-e-regiao/RF-LND-IDIOMA-005/web-app.md) | [AT](idioma-e-regiao/RF-LND-IDIOMA-005/landing-page.md) |
| [RF-LND-IDIOMA-006](idioma-e-regiao/RF-LND-IDIOMA-006/README.md) | Selos das lojas e formatos por idioma |  |  |  |  | [AT](idioma-e-regiao/RF-LND-IDIOMA-006/landing-page.md) |
| [RF-LND-ESPERA-001](lista-de-espera/RF-LND-ESPERA-001/README.md) | Modo lista de espera no lugar dos selos das lojas |  |  |  |  | [AT](lista-de-espera/RF-LND-ESPERA-001/landing-page.md) |
| [RF-LND-ESPERA-002](lista-de-espera/RF-LND-ESPERA-002/README.md) | Inscrever o e-mail |  |  |  |  | [AT ⛔](lista-de-espera/RF-LND-ESPERA-002/landing-page.md) |
| [RF-LND-ESPERA-003](lista-de-espera/RF-LND-ESPERA-003/README.md) | Informar o uso do e-mail e registrar o consentimento |  |  |  |  | [AT ⛔](lista-de-espera/RF-LND-ESPERA-003/landing-page.md) |
| [RF-LND-ESPERA-004](lista-de-espera/RF-LND-ESPERA-004/README.md) | Confirmar o e-mail |  |  |  |  | [AT ⛔](lista-de-espera/RF-LND-ESPERA-004/landing-page.md) |
| [RF-LND-ESPERA-005](lista-de-espera/RF-LND-ESPERA-005/README.md) | Sair da lista |  |  |  |  | [AT ⛔](lista-de-espera/RF-LND-ESPERA-005/landing-page.md) |
| [RF-LND-ESPERA-006](lista-de-espera/RF-LND-ESPERA-006/README.md) | Fim do modo lista de espera e retenção da inscrição |  |  |  |  | [AT ⛔](lista-de-espera/RF-LND-ESPERA-006/landing-page.md) |
| [RF-LND-INICIO-001](pagina-inicial/RF-LND-INICIO-001/README.md) | Cabeçalho: logotipo, navegação, idioma e "Entrar" |  |  |  | [AT](pagina-inicial/RF-LND-INICIO-001/web-app.md) | [AT](pagina-inicial/RF-LND-INICIO-001/landing-page.md) |
| [RF-LND-INICIO-002](pagina-inicial/RF-LND-INICIO-002/README.md) | Proposta de valor e chamada principal (hero) |  |  |  |  | [AT](pagina-inicial/RF-LND-INICIO-002/landing-page.md) |
| [RF-LND-INICIO-003](pagina-inicial/RF-LND-INICIO-003/README.md) | Obter o app conforme o dispositivo |  |  |  | [AT](pagina-inicial/RF-LND-INICIO-003/web-app.md) | [AT](pagina-inicial/RF-LND-INICIO-003/landing-page.md) |
| [RF-LND-INICIO-004](pagina-inicial/RF-LND-INICIO-004/README.md) | Como funciona em 3 passos |  |  |  |  | [AT](pagina-inicial/RF-LND-INICIO-004/landing-page.md) |
| [RF-LND-INICIO-005](pagina-inicial/RF-LND-INICIO-005/README.md) | Módulos do produto |  |  |  |  | [AT](pagina-inicial/RF-LND-INICIO-005/landing-page.md) |
| [RF-LND-INICIO-006](pagina-inicial/RF-LND-INICIO-006/README.md) | Destaque do assistente AI Native |  |  |  |  | [AT](pagina-inicial/RF-LND-INICIO-006/landing-page.md) |
| [RF-LND-INICIO-007](pagina-inicial/RF-LND-INICIO-007/README.md) | Privacidade e dependentes |  |  |  |  | [AT](pagina-inicial/RF-LND-INICIO-007/landing-page.md) |
| [RF-LND-INICIO-008](pagina-inicial/RF-LND-INICIO-008/README.md) | Em breve: módulos futuros |  |  |  |  | [AT](pagina-inicial/RF-LND-INICIO-008/landing-page.md) |
| [RF-LND-INICIO-009](pagina-inicial/RF-LND-INICIO-009/README.md) | Perguntas frequentes |  |  |  |  | [AT](pagina-inicial/RF-LND-INICIO-009/landing-page.md) |
| [RF-LND-INICIO-010](pagina-inicial/RF-LND-INICIO-010/README.md) | Chamada final |  |  |  |  | [AT](pagina-inicial/RF-LND-INICIO-010/landing-page.md) |
| [RF-LND-INICIO-011](pagina-inicial/RF-LND-INICIO-011/README.md) | Rodapé |  |  |  |  | [AT](pagina-inicial/RF-LND-INICIO-011/landing-page.md) |
| [RF-LND-INEXISTENTE-001](pagina-nao-encontrada/RF-LND-INEXISTENTE-001/README.md) | Página 404 própria com caminhos de volta |  |  |  |  | [AT](pagina-nao-encontrada/RF-LND-INEXISTENTE-001/landing-page.md) |
| [RF-LND-INEXISTENTE-002](pagina-nao-encontrada/RF-LND-INEXISTENTE-002/README.md) | Endereços reservados não usam o 404 da landing |  |  |  | [AT](pagina-nao-encontrada/RF-LND-INEXISTENTE-002/web-app.md) | [AT](pagina-nao-encontrada/RF-LND-INEXISTENTE-002/landing-page.md) |
| [RF-LND-RECURSOS-001](recursos/RF-LND-RECURSOS-001/README.md) | Página de recursos com seções por módulo |  |  |  |  | [AT](recursos/RF-LND-RECURSOS-001/landing-page.md) |
| [RF-LND-RECURSOS-002](recursos/RF-LND-RECURSOS-002/README.md) | Seção Família e convites |  |  |  |  | [AT](recursos/RF-LND-RECURSOS-002/landing-page.md) |
| [RF-LND-RECURSOS-003](recursos/RF-LND-RECURSOS-003/README.md) | Seção Alimentação |  |  |  |  | [AT](recursos/RF-LND-RECURSOS-003/landing-page.md) |
| [RF-LND-RECURSOS-004](recursos/RF-LND-RECURSOS-004/README.md) | Seção Saúde e exercícios |  |  |  |  | [AT](recursos/RF-LND-RECURSOS-004/landing-page.md) |
| [RF-LND-RECURSOS-005](recursos/RF-LND-RECURSOS-005/README.md) | Seção Assistente |  |  |  |  | [AT](recursos/RF-LND-RECURSOS-005/landing-page.md) |
| [RF-LND-RECURSOS-006](recursos/RF-LND-RECURSOS-006/README.md) | Chamada para obter o app no fim da página |  |  |  | [AT](recursos/RF-LND-RECURSOS-006/web-app.md) | [AT](recursos/RF-LND-RECURSOS-006/landing-page.md) |
