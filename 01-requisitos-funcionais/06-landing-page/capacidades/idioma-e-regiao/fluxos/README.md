---
id: FL-LND-IDIOMA
status: proposto
deriva_de: [01-requisitos-funcionais/06-landing-page/capacidades/idioma-e-regiao]
afeta: [landing-page]
atualizado: 2026-12-08
---

# fluxos — idioma-e-regiao

### FL-LND-IDIOMA-01 — Primeira visita de quem prefere português

- Ator principal: visitante.
- Requisitos: RF-LND-IDIOMA-002, RF-LND-IDIOMA-003.
- Pré-condições: sem idioma escolhido neste navegador; navegador prefere português. (decidido em 2026-12-08, LND-P-02)
- Gatilho: abre `https://my-family-pal.com/`.

**Caminho feliz**
1. A página abre em en-US e mostra a sugestão "Ver em português?".
2. O visitante toca em "Ver em português".
3. A versão pt-BR da mesma página abre e a escolha é lembrada.

**Caminhos alternativos**
- A1: no passo 2, o visitante toca em "Continuar em inglês": a sugestão some e não volta nas próximas visitas.
- A2: no passo 2, o visitante ignora a sugestão: ela continua visível até ser respondida ou dispensada.
- A3: o visitante chegou por um link `/pt-br/...`: a página já abre em pt-BR, sem sugestão.

**Pós-condições**
- Página no idioma desejado; preferência lembrada se houve escolha.

### FL-LND-IDIOMA-02 — Trocar o idioma durante a leitura

- Ator principal: visitante.
- Requisitos: RF-LND-IDIOMA-003.
- Gatilho: escolhe o outro idioma no cabeçalho ou no rodapé.

**Caminho feliz**
1. A landing abre a mesma página no outro idioma, na mesma seção.
2. A escolha é lembrada.

**Caminhos alternativos**
- A1: no passo 1, a página atual é o 404: abre o 404 no outro idioma, com os mesmos links de volta.

**Pós-condições**
- Página no novo idioma; próximas visitas abrem nesse idioma quando o endereço não tiver idioma explícito.
