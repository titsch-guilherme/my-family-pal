---
id: DESIGN-TELAS
status: proposto
deriva_de: [05-design/README, 05-design/design-system/componentes]
afeta: [app-android, app-ios, web-app, landing-page]
atualizado: 2026-12-08
---

# telas

Telas de alta fidelidade, navegáveis em HTML (`.dc.html`). Cada tela é uma pasta com o protótipo e um `README.md` (estados, requisitos e os componentes de que depende), dentro da etapa em que está:

```
telas/
├── README.md                    este arquivo
├── identidade-e-familia.md      índice do módulo: telas, rastreabilidade, decisões e pontos a confirmar
├── landing-page.md              índice do módulo da landing (site comercial)
├── saude-e-exercicios.md        índice das telas de treinos (rascunho)
├── alimentacao.md               índice das telas de alimentação (rascunho)
├── backoffice.md                índice das telas do backoffice (aprovadas)
├── inicio.md                    índice das telas do Início (módulo 07)
├── tarefas-e-calendario.md      índice das telas de tarefas e calendário (módulo 08)
├── onboarding.md                índice das telas do onboarding (módulo 09, em revisão)
├── _compartilhado/              runtime dos protótipos (_runtime/) e moldura (proto.css); não é design
├── 1-rascunho/<modulo>/<Tela>/  em elaboração
├── 2-em-revisao/<modulo>/<Tela>/ prontas para a revisão do responsável
└── 3-aprovado/<modulo>/<Tela>/  aprovadas: podem ser implementadas
```

O front matter do `README.md` de cada tela lista os componentes usados (`componentes: [...]`). **Uma tela só pode ser aprovada depois que todos esses componentes estiverem aprovados.** Ver o ciclo completo em [`../README.md`](../README.md#ciclo-de-aprovação).

## Módulos

| Módulo | Índice | Telas |
|---|---|---|
| Identidade e família | [`identidade-e-familia.md`](identidade-e-familia.md) | 19 telas (5 em revisão: login por e-mail e senha) |
| Landing-page (`my-family-pal.com`) | [`landing-page.md`](landing-page.md) | 7 telas (incluindo os e-mails da lista de espera), em `1-rascunho` |
| Saúde e exercícios (treinos) | [`saude-e-exercicios.md`](saude-e-exercicios.md) | 4 telas, em `1-rascunho` (2026-12-09) |
| Alimentação (cardápio, diário, receitas, alimentos) | [`alimentacao.md`](alimentacao.md) | 7 telas, em `1-rascunho` (2026-12-12) |
| Backoffice v1 (painel da equipe, `web-admin-app`) | [`backoffice.md`](backoffice.md) | 9 telas, aprovadas na r02 do 05 (2026-12-13) |
| Início (módulo 07) | [`inicio.md`](inicio.md) | 1 tela (Inicio), desenhada em 2026-12-14 (`DEC-310`) |
| Tarefas e calendário (módulo 08) | [`tarefas-e-calendario.md`](tarefas-e-calendario.md) | 11 telas, aprovadas em 2026-12-24 (r04) |
| Onboarding (módulo 09) | [`onboarding.md`](onboarding.md) | 1 tela (ApresentacaoModulos), em `2-em-revisao` (2026-12-24) |

## Como abrir

As telas precisam de um servidor local iniciado em `05-design/`, porque carregam os tokens e os componentes do design system por caminho relativo:

```sh
cd 05-design                      # a partir da raiz do repositório
python3 -I -m http.server 8000
```

Depois abra, por exemplo, `http://localhost:8000/telas/2-em-revisao/identidade-e-familia/Login/Login.dc.html`, ou o mapa de todas as telas do módulo em `http://localhost:8000/fluxos/mapa-identidade-e-familia.html`. Os parâmetros `?state=<id>&theme=system|light|dark&size=compact|medium|expanded|large` abrem a tela num estado, tema e tamanho de tela.

Os links entre telas são relativos e o script [`design_status.py`](../_ferramentas/design_status.py) os corrige quando uma tela muda de etapa.
