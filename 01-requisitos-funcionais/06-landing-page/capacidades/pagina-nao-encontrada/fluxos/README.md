---
id: FL-LND-INEXISTENTE
status: proposto
deriva_de: [01-requisitos-funcionais/06-landing-page/capacidades/pagina-nao-encontrada]
afeta: [landing-page]
atualizado: 2026-12-08
---

# fluxos — pagina-nao-encontrada

### FL-LND-INEXISTENTE-01 — Endereço inexistente

- Ator principal: visitante.
- Requisitos: RF-LND-INEXISTENTE-001, RF-LND-INEXISTENTE-002.
- Pré-condições: nenhuma.
- Gatilho: abre um endereço do domínio.

**Caminho feliz**
1. O endereço não é página da landing nem rota reservada.
2. A landing responde com o 404 no idioma do endereço.
3. O visitante toca em "Ir para o início" e segue `FL-LND-INICIO-01`.

**Caminhos alternativos**
- A1: no passo 1, o endereço é reservado (`/invite/`, `/app`, ...): o destino próprio responde (RF-LND-INEXISTENTE-002).
- A2: no passo 1, o endereço é um endereço legal antigo: redireciona para o atual.
- A3: no passo 3, o visitante toca em "Ver recursos": segue `FL-LND-RECURSOS-01`.

**Pós-condições**
- O visitante está numa página válida ou saiu do site.
