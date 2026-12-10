---
id: FL-SAU-EXERCICIO
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/exercicios]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-09
---

# fluxos — exercicios

### FL-SAU-EXERCICIO-01 — Escolher exercícios na biblioteca

- Ator principal: quem monta o treino (dono, outro adulto ou responsável).
- Requisitos: RF-SAU-EXERCICIO-001, -002, -003; RF-SAU-TREINO-003, -014.
- Gatilho: "Adicionar exercício" ou "Trocar" num treino, ou a entrada "Exercícios" em Saúde.

**Caminho feliz**
1. O app abre a biblioteca com busca, Chips de grupo muscular e de equipamento, e a seção "Usados recentemente".
2. O usuário busca ou filtra; cada item mostra nome, grupo primário, equipamento e o selo "Da família" quando é personalizado.
3. Marca um ou mais exercícios (em "Trocar", só um) e toca em "Adicionar {n}".
4. Volta ao treino com os exercícios no fim da lista (ou no lugar do trocado).

**Alternativos**
- A1 — toca no nome em vez de marcar: abre o detalhe (ilustração, músculos, passos, último registro) com "Adicionar ao treino".
- A2 — nada encontrado: "Criar exercício personalizado" com o nome preenchido; ao salvar, volta marcado.
- A3 — em "Trocar", a lista começa pela seção "Mesmos músculos" (`RN-SAU-TREINO-014`).

**Erros**
- E1 — sem rede: a busca usa a cópia local da biblioteca base e os personalizados já sincronizados, com o aviso "Mostrando exercícios salvos no aparelho".

### FL-SAU-EXERCICIO-02 — Ver histórico e recordes de um exercício

- Ator principal: o membro, outro adulto ou o responsável.
- Requisitos: RF-SAU-EXERCICIO-005, -006.

**Caminho feliz**
1. No detalhe do exercício (ou em "Histórico" na execução), o app mostra o gráfico do 1RM estimado por sessão, com Segmented Control "1RM", "Maior carga", "Volume".
2. Abaixo, os recordes (com data) e a lista de sessões com as séries.

**Alternativos**
- A1 — sem sessões: "Você ainda não fez este exercício."
- A2 — exercício só de repetições ou duração: o gráfico mostra repetições ou duração, sem 1RM.
