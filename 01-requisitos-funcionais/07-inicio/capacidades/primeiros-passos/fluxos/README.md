---
id: FL-INI-PASSOS
status: rascunho
deriva_de: [01-requisitos-funcionais/07-inicio/capacidades/primeiros-passos]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-10
---

# fluxos

### FL-INI-PASSOS-01 — Seguir um primeiro passo

- Ator principal: administrador de família nova.
- Requisitos: RF-INI-PASSOS-001, RF-INI-PASSOS-002.
- Pré-condições: família criada (`FL-IDF-FAMILIA-*`); pelo menos um passo não feito; área não dispensada.
- Gatilho: o app mostra o Início (depois de criar a família, ou ao abrir o app).

**Caminho feliz**
1. O Início mostra os passos ainda não feitos (`RN-INI-PASSOS-001`, `-002`).
2. O administrador toca num passo.
3. O app abre a tela do módulo dono, com a navegação no destino correspondente.
4. O administrador conclui a ação no módulo dono (ex.: envia um convite).
5. Ao voltar ao Início, o passo feito não aparece mais.

**Caminhos alternativos**
- A1 — no passo 4, o administrador desiste: ao voltar, o passo continua na lista.
- A2 — no passo 2, o administrador toca em "Dispensar": a área some para ele (`RN-INI-PASSOS-003`).
- A3 — no passo 1, todos os passos já estão feitos (ex.: entrou numa família organizada): a área não aparece.

**Erros**
- E1 — no passo 1, não é possível saber se um passo foi feito (falha ao consultar o módulo dono): o passo aparece, como se não estivesse feito; tocar nele leva à tela do módulo, que mostra o estado real.

**Pós-condições**
- A lista mostra só os passos que faltam.
