---
id: FL-IDF-MEMBRO
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/cadastro-de-membros]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-07
---

# fluxos — cadastro-de-membros

### FL-IDF-MEMBRO-01 — Adicionar dependente

- Ator principal: administrador.
- Requisitos: RF-IDF-MEMBRO-001, RF-IDF-MEMBRO-002.
- Pré-condições: administrador na tela Família.

**Caminho feliz**
1. Toca em "Adicionar".
2. Digita o nome e marca "É menor de idade"; o botão vira "Adicionar à família" e a nota explica o perfil gerenciado.
3. Toca em "Adicionar à família".
4. O app cria o perfil e abre o perfil do dependente.
5. Opcional: o responsável segue para metas, objetivos ou treinos do dependente, ou para o vínculo de conta (`FL-IDF-CONVITE-05`).

**Caminhos alternativos**
- A1 — no passo 2, desmarca a caixa: volta ao fluxo de convite de adulto (`FL-IDF-CONVITE-01`).

**Erros**
- E1 — no passo 4, falha de rede: mensagem; formulário preservado; nada é criado.

### FL-IDF-MEMBRO-02 — Gerenciar dados do dependente

- Ator principal: responsável.
- Requisitos: RF-IDF-MEMBRO-003.

**Caminho feliz**
1. No perfil do dependente, o responsável toca em um atalho (metas de macros, objetivos e progresso, treinos).
2. O app abre a tela do módulo correspondente já filtrada para o dependente.
3. O responsável cria, altera ou exclui dados; as regras de cada módulo se aplicam, sem aprovação do dependente.

### FL-IDF-MEMBRO-03 — Desvincular conta ou converter dependente em adulto (decidido em 2026-12-08, PQ-027)

- Ator principal: responsável.
- Requisitos: RF-IDF-MEMBRO-006, RF-IDF-MEMBRO-007.
- Pré-condições: dependente com conta vinculada.

**Caminho feliz (desvincular)**
1. No perfil do dependente, seção "Conta Google", o responsável escolhe "Desvincular".
2. Confirmação simples.
3. A conta perde o acesso; o perfil volta a "Sem conta".

**Caminho alternativo (converter)**
- A1 — no passo 1, escolhe "Converter em perfil adulto": confirmação reforçada explica que o responsável deixará de gerenciar os dados e que não dá para desfazer; ao confirmar, o membro vira adulto ativo com papel Membro.

### FL-IDF-MEMBRO-04 — Editar nome de exibição

- Ator principal: adulto ativo (próprio nome) ou responsável (nome do dependente) ou administrador (nome de pendente).
- Requisitos: RF-IDF-MEMBRO-009.

**Caminho feliz**
1. Abre o perfil e escolhe "Editar nome".
2. Altera o nome (1 a 60 caracteres) e salva.
3. O novo nome aparece para toda a família.

**Erros**
- E1 — nome vazio ou longo demais: o botão salvar fica desabilitado e o campo mostra a regra.
