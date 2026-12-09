---
id: FL-LND-COOKIES
status: proposto
deriva_de: [01-requisitos-funcionais/06-landing-page/capacidades/consentimento-de-cookies]
afeta: [landing-page]
atualizado: 2026-12-08
---

# fluxos — consentimento-de-cookies

### FL-LND-COOKIES-01 — Primeira escolha

- Ator principal: visitante.
- Requisitos: RF-LND-COOKIES-001, RF-LND-COOKIES-002, RF-LND-COOKIES-003.
- Pré-condições: estado "sem escolha" neste navegador.
- Gatilho: abre qualquer página da landing.

**Caminho feliz**
1. A página abre sem medição e mostra o aviso de cookies.
2. O visitante toca em "Aceitar".
3. A escolha é guardada e o aviso fecha.
4. A medição começa a ser carregada e registra a visita à página atual.

**Caminhos alternativos**
- A1: no passo 2, o visitante toca em "Recusar": a escolha é guardada, o aviso fecha e nada de medição é carregado.
- A2: no passo 2, o visitante toca em "Personalizar": o painel abre com a medição desligada; ele liga ou mantém desligada e salva.
- A3: no passo 2, o visitante ignora o aviso e navega: o estado continua "sem escolha" e o aviso reaparece na próxima página ou visita.

**Erros**
- E1: no passo 3, o navegador não permite guardar a escolha: a escolha vale só para a página atual e o aviso volta na próxima.

**Pós-condições**
- Estado "aceito" ou "recusado" guardado; medição de acordo com ele.

### FL-LND-COOKIES-02 — Rever a escolha

- Ator principal: visitante.
- Requisitos: RF-LND-COOKIES-004.
- Gatilho: toca em "Preferências de cookies" no rodapé.

**Caminho feliz**
1. O painel abre com a escolha atual.
2. O visitante muda a opção de medição e salva.
3. A nova escolha é guardada; se a medição foi retirada, os cookies de medição são apagados e ela não carrega mais.

**Caminhos alternativos**
- A1: no passo 2, o visitante fecha o painel sem salvar: nada muda.

**Pós-condições**
- Nova escolha guardada e respeitada a partir da próxima página.
