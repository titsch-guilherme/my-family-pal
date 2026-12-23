---
id: FLUXO-LND-02
status: aprovado
modulo: landing-page
telas: [landing-page/LandingInicio, landing-page/LandingRecursos, landing-page/LandingPrivacidade, landing-page/LandingExcluirConta, landing-page/Landing404]
deriva_de: [01-requisitos-funcionais/06-landing-page, 01-requisitos-funcionais/06-landing-page/capacidades/consentimento-de-cookies/fluxos, 01-requisitos-funcionais/06-landing-page/capacidades/idioma-e-regiao/fluxos, 01-requisitos-funcionais/06-landing-page/capacidades/pagina-nao-encontrada, 05-design/telas/landing-page.md]
afeta: [landing-page, web-app]
atualizado: 2026-12-09
aprovado_em: 2026-12-09
---

# Fluxo 02. Cookies, idioma e endereços

| | |
|---|---|
| Módulo | Landing-page (`my-family-pal.com`) |
| Telas | [LandingInicio](../../../../telas/3-aprovado/landing-page/LandingInicio/README.md) (`consentimento`, `preferencias`, `recusado`, `sugestao-idioma`, `en-US`), [LandingRecursos](../../../../telas/3-aprovado/landing-page/LandingRecursos/README.md), [LandingPrivacidade](../../../../telas/3-aprovado/landing-page/LandingPrivacidade/README.md), [LandingExcluirConta](../../../../telas/3-aprovado/landing-page/LandingExcluirConta/README.md), [Landing404](../../../../telas/3-aprovado/landing-page/Landing404/README.md) (`rotas-reservadas`) |
| Fora da landing | [Login](../../../../telas/3-aprovado/identidade-e-familia/Login/README.md) do web-app (`/app`, com o idioma da página); convite em [ConviteWeb](../../../../telas/3-aprovado/identidade-e-familia/ConviteWeb/README.md) |
| Requisitos | FL-LND-COOKIES-01 e -02; FL-LND-IDIOMA-01 e -02; RF-LND-COOKIES-001 a -006; RF-LND-IDIOMA-001 a -006; RF-LND-LEGAL-005; RF-LND-INEXISTENTE-001, -002 |

```
Primeira visita (estado "sem escolha"; nada de GA4)
   └─▶ [LandingInicio `consentimento`] ── Recusar | Personalizar | Aceitar     (FL-LND-COOKIES-01)
          ├─ Aceitar ──▶ aviso fecha; GA4 carrega a partir daqui (eventos sem dado pessoal)
          ├─ Recusar ──▶ [LandingInicio `recusado`]: página completa, sem GA4  (RF-LND-COOKIES-006)
          ├─ Personalizar ──▶ categorias (Análise desmarcada) ──"Salvar escolhas"──▶ aceito ou recusado
          └─ ignora e navega ──▶ continua "sem escolha"; o aviso volta na próxima página

Qualquer página ──"Preferências de cookies" (rodapé)──▶ [LandingInicio `preferencias`]    (FL-LND-COOKIES-02)
   "Sua escolha atual: análise aceita em <data>"; validade de 12 meses; vale também em /app
   ├─ desliga a Análise ──"Salvar escolhas"──▶ recusado; cookies do GA4 apagados; sem medição na próxima página
   ├─ liga a Análise ──"Salvar escolhas"──▶ aceito; GA4 passa a carregar
   └─ "Cancelar" ou X ──▶ nada muda
Escolha com mais de 12 meses, ou finalidades novas ──▶ volta ao estado "sem escolha" (aviso de novo)
Abre /app/ no mesmo navegador ──▶ o web-app respeita a mesma escolha, sem perguntar  (RF-LND-COOKIES-005)

Abre my-family-pal.com/ sem idioma escolhido                                         (FL-LND-IDIOMA-01)
   ├─ navegador em inglês ou outro idioma ──▶ página en-US, sem sugestão
   ├─ navegador em português ──▶ [LandingInicio `sugestao-idioma`]: en-US + faixa "Ver em português?"
   │      ├─ "Ver em português" ──▶ mesma página em pt-BR (/pt-br/, mesmo caminho em inglês); escolha lembrada
   │      ├─ "Continuar em inglês" ──▶ faixa some; dispensa lembrada
   │      └─ ignora ──▶ faixa continua visível
   ├─ escolha pt-BR salva antes ──▶ versão pt-BR direto (única exceção ao "sem redirecionamento")
   └─ link /pt-br/... (ex.: /pt-br/features/) ──▶ pt-BR, qualquer que seja o navegador
Troca o idioma (cabeçalho ou rodapé) ──▶ mesma página e mesma âncora no outro idioma  (FL-LND-IDIOMA-02)
   (caminhos e âncoras em inglês nos dois idiomas: /features/#nutrition ⇄ /pt-br/features/#nutrition)
"Entrar" ou "Usar no navegador" ──▶ /app/ com o idioma da página ──▶ [Login]; depois do login vale o idioma do perfil

Endereço que não é página nem rota reservada ──▶ [Landing404] (idioma do prefixo, da escolha salva ou en-US)
Rota reservada ──▶ destino próprio, nunca o 404 da landing   ([Landing404 `rotas-reservadas`], anotação)
   /invite/{token} ──▶ [ConviteWeb] (mesmo com token inválido)   /app/* ──▶ web-app   /api/*, /agent/* ──▶ erro próprio
   /.well-known/* ──▶ arquivos de verificação   endereço legal antigo ──▶ redirecionamento permanente ──▶ novo endereço
```

| # | Passo | Tela e estado | Componentes | Requisito |
|---|---|---|---|---|
| 1 | Primeira visita: aviso de cookies no topo da página (celular) ou no canto direito (telas a partir de 840 px), sem bloquear a leitura nem cobrir a chamada principal (`DEC-1040`); nenhum script, cookie ou requisição do GA4 antes da resposta | LandingInicio `consentimento` (igual em todas as telas) | ConsentBanner (Banner + Button `--secondary`), Checkbox | RF-LND-COOKIES-001, -002, -003 |
| 2a | Aceitar: o aviso fecha e a medição começa nesta página; eventos sem nome, e-mail, token ou dado de saúde; `/invite/:token` normalizado | LandingInicio (nota "Medição" da barra do protótipo) | — | RF-LND-COOKIES-003 |
| 2b | Recusar: o aviso fecha e a landing inteira funciona sem medição (ler, trocar o idioma, perguntas, lojas, web-app, convite, lista de espera) | LandingInicio `recusado` | Todos os da página, sem mudança | RF-LND-COOKIES-003, -006 |
| 3 | Rever a escolha pelo rodapé: painel com a escolha atual e a data, Análise conforme a escolha, validade de 12 meses e escolha comum com `/app`; salvar ou cancelar | LandingInicio `preferencias` | SiteFooter, ConsentBanner (Banner), Checkbox, IconButton, Button `--primary`/`--text` | RF-LND-COOKIES-004, -005 |
| 4 | Escolha lembrada: sem aviso nas visitas seguintes por 12 meses, também no web-app; vencida ou com finalidades novas, o aviso volta (passo 1) | LandingInicio `lista-de-espera` (sem aviso) → `consentimento` | — | RF-LND-COOKIES-005 |
| 5 | Primeira visita de quem prefere português: página en-US com a faixa "Ver em português?"; trocar ou dispensar, sem redirecionamento automático | LandingInicio `sugestao-idioma` | Button `--secondary`/`--text` | RF-LND-IDIOMA-002 |
| 6 | Trocar o idioma na mesma página e na mesma âncora; nomes "English (US)" e "Português (Brasil)"; escolha lembrada | Qualquer tela; `en-US` | SiteHeader (`__lang`), SiteFooter | RF-LND-IDIOMA-001, -003 |
| 7 | Endereço por idioma: todas as URLs em inglês; en-US (primário) sem prefixo, pt-BR (secundário) em `/pt-br/` com o mesmo caminho (`/features/` ⇄ `/pt-br/features/`); `hreflang` en-US, pt-BR e `x-default`; canônico próprio; sitemap com as duas versões; rotas reservadas sem prefixo | LandingInicio (nota "Endereço" da barra do protótipo) | — | RF-LND-IDIOMA-004 |
| 8 | Ir ao web-app levando o idioma: "Entrar" e "Usar no navegador" abrem `/app/?lang=pt-BR` ou `en-US`; depois do login vale o idioma do perfil | LandingInicio (nota "Ao app") → [Login](../../../../telas/3-aprovado/identidade-e-familia/Login/README.md) | Button `--primary`/`--secondary` | RF-LND-IDIOMA-005 |
| 9 | Selos das lojas e datas no formato do idioma | LandingInicio, LandingPrivacidade (`en-US`) | StoreBadge | RF-LND-IDIOMA-006 |
| 10 | Endereços legais estáveis e em inglês (`/privacy/`, `/terms/`, `/delete-account/`; em pt-BR, `/pt-br/privacy/` etc.), os mesmos das lojas e dos apps; se um mudar, o antigo redireciona de forma permanente e nunca cai no 404 | LandingPrivacidade, LandingExcluirConta; Landing404 `rotas-reservadas` | — | RF-LND-LEGAL-005 |
| 11 | Endereço inexistente: 404 no idioma do prefixo, da escolha salva ou en-US | Landing404 `padrao`, `en-US` | ActionDock com Button `--primary`/`--outline` | RF-LND-INEXISTENTE-001 |
| 12 | Rotas reservadas vão ao destino próprio (convite, web-app, API, agente, verificação), nunca ao 404 da landing | Landing404 `rotas-reservadas` (anotação) → ConviteWeb, Login | — | RF-LND-INEXISTENTE-002 |

## Desvios e erros

- **Navegador não guarda a escolha de cookies:** vale só para a página atual e o aviso volta na próxima (E1 do FL-LND-COOKIES-01).
- **Fechar o painel sem salvar:** nada muda (A1 do FL-LND-COOKIES-02).
- **Sugestão de idioma ignorada:** continua visível até ser respondida ou dispensada; não cobre o hero nem a chamada principal.
- **Trocar o idioma no 404:** abre o 404 no outro idioma, com os mesmos links de volta (A1 do FL-LND-IDIOMA-02).
- **Convite com token inválido ou vencido:** a página de convite explica o problema; o visitante nunca vê o 404 da landing.

## Telas grandes

| Tela | `compact` (< 600) | `medium` (600–839) | `expanded`+ (≥ 840) |
|---|---|---|---|
| Aviso de cookies | No topo da página, acima do cabeçalho | Igual ao compact até 839 px | Cartão no canto inferior direito, até 560 e 38% da janela |
| Painel de preferências | Largura total na base, com rolagem interna se passar da altura | Cartão de até 560 à esquerda, na base | Igual |
| Faixa de sugestão de idioma | Texto em cima, os dois botões abaixo | Texto e botões numa linha | Igual, alinhada à coluna de conteúdo |
| Anotação de rotas reservadas (404) | Endereço em cima do destino | Igual | Endereço e destino em duas colunas |

Cada tela responde a `?size=compact|medium|expanded|large` (390, 673, 1024 e 1440 px), como as telas do módulo 01.

## Critério para aprovar

- Todas as telas acima estão em `telas/3-aprovado/` (o script `design_status.py` confere).
- A sequência, os desvios e os estados batem com `FL-LND-COOKIES-01` e `-02`, `FL-LND-IDIOMA-01` e `-02` e com os requisitos citados.
- LND-P-10 (validade e escolha comum com o web-app) decididos ou aceitos como estão.
