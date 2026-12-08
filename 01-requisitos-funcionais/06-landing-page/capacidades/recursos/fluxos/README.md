---
id: FL-LND-RECURSOS
status: proposto
deriva_de: [01-requisitos-funcionais/06-landing-page/capacidades/recursos]
afeta: [landing-page]
atualizado: 2026-12-08
---

# fluxos — recursos

### FL-LND-RECURSOS-01 — Conhecer um módulo em detalhe

- Ator principal: visitante.
- Requisitos: RF-LND-RECURSOS-001 a RF-LND-RECURSOS-006.
- Pré-condições: nenhuma.
- Gatilho: toca em "Saiba mais" num cartão de módulo da página inicial, em "Recursos" no cabeçalho ou chega por um link externo.

**Caminho feliz**
1. A página de recursos abre na seção do módulo escolhido (ou no topo, se veio pelo cabeçalho).
2. O visitante lê a seção e, se quiser, rola pelas outras.
3. No fim da página, o visitante usa a chamada para obter o app (`RF-LND-RECURSOS-006`) e segue como no passo 4 de `FL-LND-INICIO-01`.

**Caminhos alternativos**
- A1: no passo 1, a âncora do link não existe (link antigo): a página abre no topo, sem erro.
- A2: no passo 2, o visitante toca no logotipo: volta à página inicial no idioma atual.
- A3: no passo 3, a landing está no modo lista de espera: segue `FL-LND-ESPERA-01`.

**Erros**
- Nenhum específico: a página é estática e não depende da API.

**Pós-condições**
- Igual a `FL-LND-INICIO-01`.
