---
id: FL-SAU-TREINO
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/treinos]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-07
---

# fluxos — treinos

### FL-SAU-TREINO-01 — Ver treinos e o plano da semana

- Ator principal: membro (o dono; ou responsável pelo dependente).
- Requisitos: RF-SAU-TREINO-001, -002, -006, -008.
- Pré-condições: aba Saúde, segmento "Treinos" (protótipo `Saude.dc.html`). Para dependente, parte do perfil do dependente.

**Caminho feliz**
1. O app mostra a faixa da semana (Seg a Dom, com a letra do treino de cada dia) e o "Próximo treino" com os exercícios.
2. Abaixo, "Meus treinos" lista os treinos, com número de exercícios, duração e "feito há ...".
3. O usuário toca em um treino e vê o detalhe.

**Caminhos alternativos**
- A1 — no passo 1, sem plano semanal: a faixa vazia convida a configurar.
- A2 — sem treinos: estado vazio com "Novo treino".

### FL-SAU-TREINO-02 — Criar ou editar treino

- Ator principal: dono do treino, ou responsável.
- Requisitos: RF-SAU-TREINO-003, -004, -006.
- Gatilho: "Novo treino" ou "Editar".

**Caminho feliz**
1. O app abre o formulário: nome, duração estimada (opcional), exercícios.
2. O usuário adiciona exercícios (nome, séries, repetições ou duração, carga) e os ordena.
3. Opcional: atribui o treino a dias da semana (e horário).
4. Toca em "Salvar".

**Erros**
- E1 — no passo 4, validação (`RN-SAU-TREINO-003`, `-004`): campos destacados; nada é salvo.
- E2 — falha de rede: formulário preservado.

**Pós-condições**
- Treino salvo para o membro-alvo.

### FL-SAU-TREINO-03 — Fazer e registrar uma sessão

- Ator principal: membro (o próprio, inclusive dependente com conta).
- Requisitos: RF-SAU-TREINO-007.
- Gatilho: toca em "Iniciar treino" [sugestão SAU-P-04].

**Caminho feliz**
1. O app abre o treino em modo de execução, listando os exercícios.
2. O usuário ajusta cargas e repetições realizadas, se quiser.
3. Toca em "Concluir treino"; a sessão é registrada com data, duração e ajustes.

**Alternativos**
- A1 — abandona sem concluir: nada é registrado.

**Erros**
- E1 — falha de rede ao concluir: a sessão fica pendente no aparelho para reenvio; o usuário vê o aviso.

### FL-SAU-TREINO-04 — Excluir treino

- Ator principal: dono do treino, ou responsável.
- Requisitos: RF-SAU-TREINO-005.

**Caminho feliz**
1. No detalhe, "Excluir".
2. Confirmação simples ("As sessões já registradas serão mantidas").
3. O treino sai da lista e do plano semanal.
