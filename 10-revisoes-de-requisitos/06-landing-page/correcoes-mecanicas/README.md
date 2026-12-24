---
id: REV-LND-CORRECOES-MECANICAS
status: registro
deriva_de: [08-governanca/backlog/divergencias.md, 08-governanca/atas-e-decisoes/decisoes-de-implementacao.md]
afeta: [10-revisoes-de-requisitos/06-landing-page/estado.json]
atualizado: 2026-12-23
---

# Correções mecânicas — 06-landing-page

Itens aprovados que mudaram só para obedecer a algo já aprovado, sem escolha nova (`AGENTS.md`, seção 7, regra 21). A aprovação continuou valendo, sem rodada. O responsável lê esta lista depois e pode desfazer qualquer linha: basta dizer qual, e o item volta para uma rodada (`revisao_requisitos.py reabrir`).

As correções até 2026-12-24 estão na tabela abaixo. As novas ficam nesta pasta, um arquivo por correção, gravado pelo `revisao_requisitos.py recarimbar` (`DEC-1360`).

| Data | Item | Divergência | Regra que já decidia | O que mudou | Hash |
|---|---|---|---|---|---|
| 2026-12-23 | Tela landing-page/Landing404 | DIV-176 | DEC-1040: o aviso de cookies fica no canto direito a partir de 840 px e no topo da página abaixo disso | Aviso de cookies da landing na posição que não cobre a chamada principal; painel de preferências sem mudança | `7e46e641` → `83bf7f99` |
| 2026-12-23 | Tela landing-page/LandingExcluirConta | DIV-176 | DEC-1040: o aviso de cookies fica no canto direito a partir de 840 px e no topo da página abaixo disso | Aviso de cookies da landing na posição que não cobre a chamada principal; painel de preferências sem mudança | `cae3d5e2` → `18f90f7a` |
| 2026-12-23 | Tela landing-page/LandingInicio | DIV-176 | DEC-1040: o aviso de cookies fica no canto direito a partir de 840 px e no topo da página abaixo disso | Aviso de cookies da landing na posição que não cobre a chamada principal; painel de preferências sem mudança | `cfa6bc12` → `2ac458f5` |
| 2026-12-23 | Tela landing-page/LandingListaDeEspera | DIV-176 | DEC-1040: o aviso de cookies fica no canto direito a partir de 840 px e no topo da página abaixo disso | Aviso de cookies da landing na posição que não cobre a chamada principal; painel de preferências sem mudança | `8ed6df55` → `4776991a` |
| 2026-12-23 | Tela landing-page/LandingPrivacidade | DIV-176 | DEC-1040: o aviso de cookies fica no canto direito a partir de 840 px e no topo da página abaixo disso | Aviso de cookies da landing na posição que não cobre a chamada principal; painel de preferências sem mudança | `ed69b8c3` → `95a53e17` |
| 2026-12-23 | Tela landing-page/LandingRecursos | DIV-176 | DEC-1040: o aviso de cookies fica no canto direito a partir de 840 px e no topo da página abaixo disso | Aviso de cookies da landing na posição que não cobre a chamada principal; painel de preferências sem mudança | `086f2f5a` → `f5b1f47f` |
| 2026-12-23 | Componente ConsentBanner | DIV-176 | DEC-1040: o aviso de cookies fica no canto direito a partir de 840 px e no topo da página abaixo disso | Aviso de cookies da landing na posição que não cobre a chamada principal; painel de preferências sem mudança | `96b2177a` → `3afcb785` |
| 2026-12-23 | Fluxo landing-page/02-cookies-e-idioma | DIV-176 | DEC-1040: o aviso de cookies fica no canto direito a partir de 840 px e no topo da página abaixo disso | Aviso de cookies da landing na posição que não cobre a chamada principal; painel de preferências sem mudança | `297cd558` → `8c37a4cf` |
| 2026-12-23 | Componente ConsentBanner | DIV-541 | DEC-054: vale o RF aprovado (RF-LND-COOKIES-002) | README e prévia do ConsentBanner com Aceitar e Recusar --secondary, como o protótipo aprovado | `3afcb785` → `c85a1a1f` |
