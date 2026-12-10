---
id: ESP-FILA-LAND-LND
status: gerado
afeta: [landing-page]
atualizado: 2026-12-10
---

# Fila de `landing-page` — 06-landing-page

_Gerado por `11-especificacoes/_ferramentas/especificacao.py`; não edite à mão._

Tudo o que `landing-page` precisa implementar neste módulo, na ordem sugerida. Pegue a primeira spec `a fazer` e `pronta`, marque `em implementação` com o seu nome (`especificacao.py status <RF> landing-page "em implementação" --responsavel <quem>`) e siga a spec.

## Design system (web-app)

Implemente antes das telas que os usam (podem ser feitos em paralelo entre si).

| Componente | Spec | Status | Prontidão |
|---|---|---|---|
| Accordion | [Accordion/web-app.md](../../00-design-system/Accordion/web-app.md) | em implementação | pronta |
| ActionDock | [ActionDock/web-app.md](../../00-design-system/ActionDock/web-app.md) | em implementação | pronta |
| Avatar | [Avatar/web-app.md](../../00-design-system/Avatar/web-app.md) | em implementação | pronta |
| Badge | [Badge/web-app.md](../../00-design-system/Badge/web-app.md) | em implementação | pronta |
| Banner | [Banner/web-app.md](../../00-design-system/Banner/web-app.md) | em implementação | pronta |
| Button | [Button/web-app.md](../../00-design-system/Button/web-app.md) | em implementação | pronta |
| Card | [Card/web-app.md](../../00-design-system/Card/web-app.md) | em implementação | pronta |
| ChatBubble | [ChatBubble/web-app.md](../../00-design-system/ChatBubble/web-app.md) | a fazer | pronta |
| Checkbox | [Checkbox/web-app.md](../../00-design-system/Checkbox/web-app.md) | em implementação | pronta |
| Chip | [Chip/web-app.md](../../00-design-system/Chip/web-app.md) | a fazer | pronta |
| Composer | [Composer/web-app.md](../../00-design-system/Composer/web-app.md) | a fazer | pronta |
| ConfirmCard | [ConfirmCard/web-app.md](../../00-design-system/ConfirmCard/web-app.md) | a fazer | pronta |
| ConsentBanner | [ConsentBanner/web-app.md](../../00-design-system/ConsentBanner/web-app.md) | em implementação | pronta |
| Field | [Field/web-app.md](../../00-design-system/Field/web-app.md) | em implementação | pronta |
| IconButton | [IconButton/web-app.md](../../00-design-system/IconButton/web-app.md) | em implementação | pronta |
| ListItem | [ListItem/web-app.md](../../00-design-system/ListItem/web-app.md) | em implementação | pronta |
| MealCard | [MealCard/web-app.md](../../00-design-system/MealCard/web-app.md) | a fazer | pronta |
| ProgressBar | [ProgressBar/web-app.md](../../00-design-system/ProgressBar/web-app.md) | em implementação | pronta |
| SiteFooter | [SiteFooter/web-app.md](../../00-design-system/SiteFooter/web-app.md) | em implementação | pronta |
| SiteHeader | [SiteHeader/web-app.md](../../00-design-system/SiteHeader/web-app.md) | em implementação | pronta |
| StoreBadge | [StoreBadge/web-app.md](../../00-design-system/StoreBadge/web-app.md) | em implementação | pronta |

## Requisitos

| # | RF | Título | Spec | Status | Prontidão | Responsável |
|---|---|---|---|---|---|---|
| 1 | RF-LND-COOKIES-001 | Aviso de cookies na primeira visita | [spec](../consentimento-de-cookies/RF-LND-COOKIES-001/landing-page.md) | implementada | pronta | Claude (thread do projeto) |
| 2 | RF-LND-COOKIES-002 | Aceitar ou recusar com o mesmo esforço | [spec](../consentimento-de-cookies/RF-LND-COOKIES-002/landing-page.md) | implementada | pronta | Claude (thread do projeto) |
| 3 | RF-LND-COOKIES-003 | Medição só depois do consentimento | [spec](../consentimento-de-cookies/RF-LND-COOKIES-003/landing-page.md) | implementada | pronta | Claude (thread do projeto) |
| 4 | RF-LND-COOKIES-004 | Rever a escolha pelo rodapé | [spec](../consentimento-de-cookies/RF-LND-COOKIES-004/landing-page.md) | implementada | pronta | Claude (thread do projeto) |
| 5 | RF-LND-COOKIES-005 | Escolha lembrada e renovada | [spec](../consentimento-de-cookies/RF-LND-COOKIES-005/landing-page.md) | implementada | pronta | Claude (thread do projeto) |
| 6 | RF-LND-COOKIES-006 | Landing completa sem consentimento | [spec](../consentimento-de-cookies/RF-LND-COOKIES-006/landing-page.md) | implementada | pronta | Claude (thread do projeto) |
| 7 | RF-LND-LEGAL-001 | Política de privacidade pública | [spec](../conteudo-legal/RF-LND-LEGAL-001/landing-page.md) | implementada | pronta | Claude (thread do projeto) |
| 8 | RF-LND-LEGAL-002 | Termos de uso públicos | [spec](../conteudo-legal/RF-LND-LEGAL-002/landing-page.md) | implementada | pronta | Claude (thread do projeto) |
| 9 | RF-LND-LEGAL-003 | Versão e data de vigência dos textos legais | [spec](../conteudo-legal/RF-LND-LEGAL-003/landing-page.md) | implementada | pronta | Claude (thread do projeto) |
| 10 | RF-LND-LEGAL-004 | Página pública de exclusão de conta | [spec](../conteudo-legal/RF-LND-LEGAL-004/landing-page.md) | implementada | pronta | Claude (thread do projeto) |
| 11 | RF-LND-LEGAL-005 | Endereços legais estáveis para apps e lojas | [spec](../conteudo-legal/RF-LND-LEGAL-005/landing-page.md) | implementada | pronta | Claude (thread do projeto) |
| 12 | RF-LND-IDIOMA-001 | Todo o conteúdo em en-US e pt-BR | [spec](../idioma-e-regiao/RF-LND-IDIOMA-001/landing-page.md) | implementada | pronta | Claude (thread do projeto) |
| 13 | RF-LND-IDIOMA-002 | Idioma da primeira visita | [spec](../idioma-e-regiao/RF-LND-IDIOMA-002/landing-page.md) | implementada | pronta | Claude (thread do projeto) |
| 14 | RF-LND-IDIOMA-003 | Trocar o idioma na mesma página | [spec](../idioma-e-regiao/RF-LND-IDIOMA-003/landing-page.md) | implementada | pronta | Claude (thread do projeto) |
| 15 | RF-LND-IDIOMA-004 | Endereço por idioma e indicação aos buscadores | [spec](../idioma-e-regiao/RF-LND-IDIOMA-004/landing-page.md) | implementada | pronta | Claude (thread do projeto) |
| 16 | RF-LND-IDIOMA-005 | Idioma levado ao app | [spec](../idioma-e-regiao/RF-LND-IDIOMA-005/landing-page.md) | implementada | pronta | Claude (thread do projeto) |
| 17 | RF-LND-IDIOMA-006 | Selos das lojas e formatos por idioma | [spec](../idioma-e-regiao/RF-LND-IDIOMA-006/landing-page.md) | implementada | pronta | Claude (thread do projeto) |
| 18 | RF-LND-ESPERA-001 | Modo lista de espera no lugar dos selos das lojas | [spec](../lista-de-espera/RF-LND-ESPERA-001/landing-page.md) | implementada | pronta | Claude (thread do projeto) |
| 19 | RF-LND-ESPERA-002 | Inscrever o e-mail | [spec](../lista-de-espera/RF-LND-ESPERA-002/landing-page.md) | implementada | pronta | Claude (thread do projeto) |
| 20 | RF-LND-ESPERA-003 | Informar o uso do e-mail e registrar o consentimento | [spec](../lista-de-espera/RF-LND-ESPERA-003/landing-page.md) | implementada | pronta | Claude (thread do projeto) |
| 21 | RF-LND-ESPERA-004 | Confirmar o e-mail | [spec](../lista-de-espera/RF-LND-ESPERA-004/landing-page.md) | implementada | pronta | Claude (thread do projeto) |
| 22 | RF-LND-ESPERA-005 | Sair da lista | [spec](../lista-de-espera/RF-LND-ESPERA-005/landing-page.md) | implementada | pronta | Claude (thread do projeto) |
| 23 | RF-LND-ESPERA-006 | Fim do modo lista de espera e retenção da inscrição | [spec](../lista-de-espera/RF-LND-ESPERA-006/landing-page.md) | implementada | pronta | Claude (thread do projeto) |
| 24 | RF-LND-INICIO-001 | Cabeçalho: logotipo, navegação, idioma e "Entrar" | [spec](../pagina-inicial/RF-LND-INICIO-001/landing-page.md) | implementada | pronta | Claude (thread do projeto) |
| 25 | RF-LND-INICIO-002 | Proposta de valor e chamada principal (hero) | [spec](../pagina-inicial/RF-LND-INICIO-002/landing-page.md) | implementada | pronta | Claude (thread do projeto) |
| 26 | RF-LND-INICIO-003 | Obter o app conforme o dispositivo | [spec](../pagina-inicial/RF-LND-INICIO-003/landing-page.md) | implementada | pronta | Claude (thread do projeto) |
| 27 | RF-LND-INICIO-004 | Como funciona em 3 passos | [spec](../pagina-inicial/RF-LND-INICIO-004/landing-page.md) | implementada | pronta | Claude (thread do projeto) |
| 28 | RF-LND-INICIO-005 | Módulos do produto | [spec](../pagina-inicial/RF-LND-INICIO-005/landing-page.md) | implementada | pronta | Claude (thread do projeto) |
| 29 | RF-LND-INICIO-006 | Destaque do assistente AI Native | [spec](../pagina-inicial/RF-LND-INICIO-006/landing-page.md) | implementada | pronta | Claude (thread do projeto) |
| 30 | RF-LND-INICIO-007 | Privacidade e dependentes | [spec](../pagina-inicial/RF-LND-INICIO-007/landing-page.md) | implementada | pronta | Claude (thread do projeto) |
| 31 | RF-LND-INICIO-008 | Em breve: módulos futuros | [spec](../pagina-inicial/RF-LND-INICIO-008/landing-page.md) | implementada | pronta | Claude (thread do projeto) |
| 32 | RF-LND-INICIO-009 | Perguntas frequentes | [spec](../pagina-inicial/RF-LND-INICIO-009/landing-page.md) | implementada | pronta | Claude (thread do projeto) |
| 33 | RF-LND-INICIO-010 | Chamada final | [spec](../pagina-inicial/RF-LND-INICIO-010/landing-page.md) | implementada | pronta | Claude (thread do projeto) |
| 34 | RF-LND-INICIO-011 | Rodapé | [spec](../pagina-inicial/RF-LND-INICIO-011/landing-page.md) | implementada | pronta | Claude (thread do projeto) |
| 35 | RF-LND-INEXISTENTE-001 | Página 404 própria com caminhos de volta | [spec](../pagina-nao-encontrada/RF-LND-INEXISTENTE-001/landing-page.md) | implementada | pronta | Claude (thread do projeto) |
| 36 | RF-LND-INEXISTENTE-002 | Endereços reservados não usam o 404 da landing | [spec](../pagina-nao-encontrada/RF-LND-INEXISTENTE-002/landing-page.md) | implementada | pronta | Claude (thread do projeto) |
| 37 | RF-LND-RECURSOS-001 | Página de recursos com seções por módulo | [spec](../recursos/RF-LND-RECURSOS-001/landing-page.md) | implementada | pronta | Claude (thread do projeto) |
| 38 | RF-LND-RECURSOS-002 | Seção Família e convites | [spec](../recursos/RF-LND-RECURSOS-002/landing-page.md) | implementada | pronta | Claude (thread do projeto) |
| 39 | RF-LND-RECURSOS-003 | Seção Alimentação | [spec](../recursos/RF-LND-RECURSOS-003/landing-page.md) | implementada | pronta | Claude (thread do projeto) |
| 40 | RF-LND-RECURSOS-004 | Seção Saúde e exercícios | [spec](../recursos/RF-LND-RECURSOS-004/landing-page.md) | implementada | pronta | Claude (thread do projeto) |
| 41 | RF-LND-RECURSOS-005 | Seção Assistente | [spec](../recursos/RF-LND-RECURSOS-005/landing-page.md) | implementada | pronta | Claude (thread do projeto) |
| 42 | RF-LND-RECURSOS-006 | Chamada para obter o app no fim da página | [spec](../recursos/RF-LND-RECURSOS-006/landing-page.md) | implementada | pronta | Claude (thread do projeto) |
