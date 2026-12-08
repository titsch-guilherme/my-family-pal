---
id: FLUXO-LND-01
status: aprovado
modulo: landing-page
telas: [landing-page/LandingInicio, landing-page/LandingRecursos, landing-page/LandingPrivacidade, landing-page/LandingExcluirConta, landing-page/Landing404]
deriva_de: [01-requisitos-funcionais/06-landing-page, 01-requisitos-funcionais/06-landing-page/capacidades/pagina-inicial/fluxos, 05-design/telas/landing-page.md]
afeta: [landing-page, web-app]
atualizado: 2026-12-08
aprovado_em: 2026-12-08
---

# Fluxo 01. Visitante até o app

| | |
|---|---|
| Módulo | Landing-page (`my-family-pal.com`) |
| Telas | [LandingInicio](../../../../telas/3-aprovado/landing-page/LandingInicio/README.md), [LandingRecursos](../../../../telas/3-aprovado/landing-page/LandingRecursos/README.md), [LandingPrivacidade](../../../../telas/3-aprovado/landing-page/LandingPrivacidade/README.md), [LandingExcluirConta](../../../../telas/3-aprovado/landing-page/LandingExcluirConta/README.md), [Landing404](../../../../telas/3-aprovado/landing-page/Landing404/README.md) |
| Fora da landing | Ficha do Google Play ou da App Store; [Login](../../../../telas/2-em-revisao/identidade-e-familia/Login/README.md) do web-app (`/app`); convite em [ConviteWeb](../../../../telas/2-em-revisao/identidade-e-familia/ConviteWeb/README.md) |
| Requisitos | FL-LND-INICIO-01 e -02; RF-LND-INICIO-001 a -011; RF-LND-RECURSOS-001 a -006; RF-LND-COOKIES-001 a -004; RF-LND-IDIOMA-001, -003; RF-LND-ESPERA-001 a -003; RF-LND-LEGAL-001 a -004; RF-LND-INEXISTENTE-001 |

```
Visitante abre my-family-pal.com (busca, indicação, link)
   └─▶ [LandingInicio] ── aviso de cookies na base (estado `consentimento`) ── Recusar | Personalizar | Aceitar
          │  (a página funciona com o aviso aberto; nada de GA4 sem escolha)
          ├─ lê: hero → Como funciona → Módulos → Assistente → Privacidade → Em breve → Perguntas
          │      ├─ "Saiba mais sobre <módulo>" ──▶ [LandingRecursos #módulo] ──▶ mesmos destinos no fim
          │      ├─ "Ler a política de privacidade" ──▶ [LandingPrivacidade]
          │      └─ "Como excluir a conta" ──▶ [LandingExcluirConta] ──"Abrir no navegador"──▶ /app
          ├─ modo lançamento:
          │      ├─ selo Google Play / App Store ──▶ ficha da loja ──▶ instala ──▶ app (Login)
          │      └─ "Usar no navegador" (primária no computador) ──▶ /app ──▶ [Login] Continuar com Google
          ├─ modo lista de espera (`pre-lancamento`): e-mail ──"Quero ser avisado"──▶ "Confira seu e-mail"   (resto no fluxo 03)
          ├─ troca o idioma (cabeçalho ou rodapé) ──▶ mesma página no outro idioma
          └─ "Entrar" (cabeçalho, qualquer página) ──▶ /app ──▶ sessão retomada ou [Login]   (FL-LND-INICIO-02)

Endereço que não existe (não reservado) ──▶ [Landing404] ── "Ir para o início" | "Ver os recursos"

Convite (só referência; fluxo próprio em identidade e família):
   my-family-pal.com/invite/{token} sem o app ──▶ [ConviteWeb] ── loja | "Continuar no navegador" ──▶ [AceitarConvite]
   ver fluxos/2-em-revisao/identidade-e-familia/03-aceitar-convite
```

| # | Passo | Tela e estado | Componentes | Requisito |
|---|---|---|---|---|
| 1 | Primeira visita: aviso de cookies na base, sem bloquear a leitura; "Recusar" e "Aceitar" com o mesmo peso | LandingInicio `consentimento` | ConsentBanner (Banner + Button `--secondary`), Checkbox em Personalizar | RF-LND-COOKIES-001, -002 |
| 2 | Leitura da página: proposta de valor, três passos, módulos com amostras reais, conversa com o assistente, privacidade e menores, em breve, perguntas | LandingInicio `padrao` | SiteHeader, MealCard, ProgressBar, Composer, ChatBubble, ConfirmCard, ListItem, Badge, Accordion | RF-LND-INICIO-002 a -009 |
| 3a | Baixar o app: selo da loja | LandingInicio `padrao` (hero ou chamada final) | StoreBadge | RF-LND-INICIO-003, RF-LND-IDIOMA-006 |
| 3b | Usar no navegador: `/app`, login com Google | LandingInicio → [Login](../../../../telas/2-em-revisao/identidade-e-familia/Login/README.md) | Button `--primary --lg` | RF-LND-INICIO-003; RF-IDF-AUTH-009 |
| 3c | Lista de espera (hipótese LND-P-01): e-mail e resposta única | LandingInicio `pre-lancamento` | Field, Button `--primary`, Banner `--success` | RF-LND-ESPERA-001 a -003 |
| 4 | Saber mais de um módulo e voltar ao passo 3 | LandingRecursos | Chip (atalhos), MealCard, ProgressBar, ChatBubble, ListItem, StoreBadge | RF-LND-RECURSOS-001 a -006 |
| 5 | Ler política, termos ou como excluir a conta | LandingPrivacidade `privacidade`/`termos`; LandingExcluirConta | Accordion (sumário no celular), Banner `--warning`, Card | RF-LND-LEGAL-001 a -004 |
| 6 | Rever cookies a qualquer momento (detalhe no fluxo 02) | Rodapé de qualquer tela → LandingInicio `preferencias` | SiteFooter, ConsentBanner | RF-LND-COOKIES-004 |
| 7 | Trocar de idioma | Qualquer tela; estado `en-US` | SiteHeader (`__lang`), SiteFooter | RF-LND-IDIOMA-001, -003 |
| 8 | Endereço inexistente | Landing404 | Button `--primary`/`--outline` | RF-LND-INEXISTENTE-001 |

Continuações: [`02-cookies-e-idioma`](../02-cookies-e-idioma/README.md) (rever a escolha de cookies, recusa, sugestão e endereços por idioma, rotas reservadas) e [`03-lista-de-espera`](../03-lista-de-espera/README.md) (inscrição, e-mails, confirmação, saída e lançamento).

## Desvios e erros

- **Ignorar o aviso de cookies:** a página continua utilizável; nada é medido (passo 1).
- **Loja indisponível no país:** tratado pela loja; o visitante volta e usa "Usar no navegador".
- **Web-app fora do ar:** tratado pelo web-app; a landing continua no ar.
- **Link de convite incompleto:** cai no 404, que explica como são os links de convite.
- **Celular:** a ordem dos destinos por aparelho (loja da plataforma em destaque) ainda não foi desenhada (LND-P-07).

## Telas grandes

| Tela | `compact` (< 600) | `medium` (600–839) | `expanded`+ (≥ 840) |
|---|---|---|---|
| Cabeçalho | Logotipo, Entrar, menu | + idioma | Navegação completa, sem menu |
| LandingInicio | Uma coluna; ilustração abaixo do texto | Uma coluna, margens de 24 | Hero em duas colunas (7/5); módulos em três portas; assistente e privacidade em duas colunas |
| LandingPrivacidade | Sumário em Accordion | Igual | Sumário fixo à esquerda a partir de 1040 |
| Aviso de cookies | Largura total na base | Cartão de até 560 à esquerda | Igual |

## Critério para aprovar

- Todas as telas acima estão em `telas/3-aprovado/` (o script `design_status.py` confere).
- A sequência, os desvios e os estados batem com `FL-LND-INICIO-01` e `-02` e com os requisitos citados.
