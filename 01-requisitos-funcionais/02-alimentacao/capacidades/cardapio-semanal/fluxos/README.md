---
id: FL-ALI-CARDAPIO
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/cardapio-semanal]
afeta: [app-android, app-ios, web-app, api-agente]
atualizado: 2026-12-31
---

# fluxos — cardapio-semanal

### FL-ALI-CARDAPIO-01 — Gerar o cardápio da semana

- Ator principal: membro adulto.
- Requisitos: RF-ALI-CARDAPIO-002, -003, -006, -007, -009.
- Pré-condições: o catálogo tem receitas elegíveis; idealmente, ao menos um membro com meta.
- Gatilho: toca em "Gerar cardápio" na aba Cardápio, o atalho para quem não quer o passo a passo (`FL-ALI-CARDAPIO-05`).

**Caminho feliz**
1. O app mostra a semana alvo e as opções (refeições a planejar).
2. O usuário confirma.
3. O app mostra a cena e as frases enquanto monta o cardápio (`RN-ALI-CARDAPIO-023`, `-004` a `-007`) e o abre em **Rascunho**, com a cobertura por membro e por dia.

**Caminhos alternativos**
- A1 — no passo 1, a semana já tem cardápio: o app avisa que será substituído e pede confirmação simples (`RF-ALI-CARDAPIO-006`).
- A2 — no passo 3, a cobertura de algum membro ficou fora da faixa: o dia mostra o aviso e a sugestão (`RF-ALI-CARDAPIO-009`).
- A3 — nenhum membro tem meta: o cardápio é gerado com porções padrão e há um atalho para as metas.

**Erros**
- E1 — pré-condição: sem receitas elegíveis: o app explica e leva a "Nova receita"; nada é gerado.
- E2 — no passo 3, falha ou demora excessiva: mensagem; o cardápio anterior permanece.

**Pós-condições**
- Cardápio da semana em Rascunho.

### FL-ALI-CARDAPIO-02 — Revisar, ajustar e aprovar

- Ator principal: membro adulto.
- Requisitos: RF-ALI-CARDAPIO-001, -003, -004, -005, -021.
- Pré-condições: cardápio em Rascunho (protótipo `Cardapio.dc.html`).

**Caminho feliz**
1. Navega pelos dias (Seg a Dom) e vê refeições, porções e "Metas atendidas no dia".
2. Em uma refeição, toca em "Trocar" ou "Adicionar item", escolhe na mesma busca do Diário (`RN-ALI-CARDAPIO-027`) e o app recalcula porções e cobertura.
3. Satisfeito, toca em "Aprovar cardápio da semana"; o estado vai para Aprovado.

**Caminhos alternativos**
- A1 — no passo 2, em "Ajustar refeição", escolhe a pessoa e muda a porção ou os ingredientes flexíveis pela barra, vendo o dia dela mudar (`RF-ALI-CARDAPIO-015`): fica marcada como manual; cobertura recalculada.
- A2 — no passo 2, escolhe receita de categoria incompatível: aviso e confirmação.
- A4 — no passo 2, numa refeição com vários itens, muda a barra de um item, a do prato inteiro, ou tira um item (`RF-ALI-CARDAPIO-021`).
- A3 — o cardápio já é Aprovado: os ajustes valem e são registrados.

**Erros**
- E1 — no passo 3, falha de rede: o estado não muda; mensagem.

**Pós-condições**
- Cardápio aprovado, visível a todos os membros.

### FL-ALI-CARDAPIO-03 — Gerar pelo assistente (removido)

Removido em 2026-12-12 (revisão r02 do módulo 02): o fluxo dependia do assistente e do provedor de LLM, adiados (ADR-0024, `ADI-001`). Volta com `BL-ALI-CARDAPIO-01`.

### FL-ALI-CARDAPIO-04 — Consultar o cardápio de hoje

- Ator principal: qualquer membro.
- Requisitos: RF-ALI-CARDAPIO-011, -001.

**Caminho feliz**
1. O usuário abre o cardápio (app) ou pergunta ao assistente.
2. Vê as refeições de hoje com receita, kcal por porção e as próprias porções.

**Alternativos**
- A1 — sem cardápio na semana: "Nenhum cardápio para esta semana" e, para adultos, atalho para gerar.

### FL-ALI-CARDAPIO-05 — Montar o cardápio passo a passo

- Ator principal: membro adulto.
- Requisitos: RF-ALI-CARDAPIO-016, -017, -021, -003, -006, -010; RF-ALI-RESTRICAO-004.
- Pré-condições: o catálogo tem receitas elegíveis; com conexão.
- Gatilho: toca em "Montar passo a passo" na semana vazia, no guia ou na folha "Gerar cardápio" de uma semana que já tem cardápio.

**Caminho feliz**
1. Confere a semana e marca as refeições que quer planejar.
2. O app abre a segunda-feira com as sugestões do café da manhã.
3. Escolhe uma sugestão, ou um ou mais itens em "Buscar alimento ou receita"; o app calcula as quantidades de cada membro, atualiza a cobertura do dia e abre a próxima refeição.
4. Com o dia pronto, toca em "Próximo dia"; repete até domingo.
5. No resumo, confere a cobertura de cada um por dia e toca em "Criar cardápio".
6. O cardápio abre em **Rascunho**, para ajustar e aprovar (`FL-ALI-CARDAPIO-02`).

**Caminhos alternativos**
- A1 — no passo 3, nenhuma sugestão serve: "Buscar alimento ou receita" abre a mesma busca do Diário (`RN-ALI-CARDAPIO-027`). A pessoa escolhe até 10 itens, confere o aviso de restrição, se houver, e volta com a refeição pronta.
- A9 — no passo 3, "Adicionar item" junta outros itens a uma refeição já escolhida, e o × tira um deles (`RF-ALI-CARDAPIO-021`).
- A2 — no passo 3, "Repetir em outros dias" leva a escolha para os dias marcados.
- A3 — no passo 3, "Não planejar" deixa a refeição fora do dia.
- A4 — em qualquer passo, "Completar com o app" escolhe o que falta e vai ao passo 5.
- A5 — no passo 5, tocar num dia volta a ele.
- A6 — no passo 5, a semana já tem cardápio: confirmação antes de substituir.
- A7 — sai no meio: a montagem fica guardada no aparelho e o Cardápio oferece "Continuar" (`RN-ALI-CARDAPIO-022`).
- A8 — no passo 3, "Copiar de <dia anterior>" traz uma refeição do dia anterior, também de outra refeição (o jantar de ontem no almoço de hoje); no primeiro dia, traz do cardápio da semana anterior, se houver.

**Erros**
- E1 — sem receitas elegíveis para uma refeição: o app explica e leva a "Nova receita"; dá para seguir com "Não planejar".
- E2 — a conexão cai no meio: as escolhas ficam guardadas; o app avisa e pede conexão para seguir.
- E3 — no passo 5, falha ao gravar: mensagem com "Tentar de novo"; nada muda no cardápio e a montagem continua guardada.

**Pós-condições**
- Cardápio da semana em Rascunho; a montagem guardada é apagada.

### FL-ALI-CARDAPIO-06 — Limpar um dia ou descartar o cardápio

- Ator principal: membro adulto.
- Requisitos: RF-ALI-CARDAPIO-019, -020, -004, -021.
- Pré-condições: a semana atual ou uma futura tem cardápio, em Rascunho ou Aprovado; com conexão.
- Gatilho: "Mais ações" no topo do Cardápio.

**Caminho feliz**
1. Toca em "Limpar <dia>", com o dia aberto na tela.
2. Lê quantas refeições saem e confirma em "Limpar o dia".
3. O dia fica sem refeições; em cada uma, "Escolher" abre a mesma busca do Diário, para um ou mais itens (`RN-ALI-CARDAPIO-027`).

**Caminhos alternativos**
- A1 — no passo 1, toca em "Descartar o cardápio" e confirma: a semana volta a ficar sem cardápio, com "Montar passo a passo", "Gerar cardápio" e "Repetir uma semana".
- A2 — na confirmação, "Cancelar" ou fechar: nada muda.

**Erros**
- E1 — falha de rede: mensagem; o cardápio continua como estava.

**Pós-condições**
- O dia ou a semana sem refeições planejadas; o diário não muda e a lista de compras é recalculada.
