---
id: FL-SAU-PROGRESSO
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/progresso]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-07
---

# fluxos — progresso

### FL-SAU-PROGRESSO-01 — Registrar progresso

- Ator principal: dono do objetivo, responsável, ou dependente com conta (o próprio).
- Requisitos: RF-SAU-PROGRESSO-001, -006.
- Pré-condições: existe um objetivo ativo do membro-alvo; usuário na tela do objetivo (protótipo `Objetivo.dc.html`).

**Caminho feliz**
1. Na seção "Registrar progresso", vê o campo "Valor (kg)" e "Data" (hoje por padrão).
2. Informa o valor e toca em "Salvar registro".
3. O app valida (`RN-SAU-PROGRESSO-001`, `-003`), salva e atualiza o cartão (valor atual, % concluído, faltam) e o gráfico.

**Caminhos alternativos**
- A1 — no passo 1, altera a data para um dia anterior.
- A2 — no passo 3, o alvo foi atingido: o app avisa e oferece "Concluir objetivo".
- A3 — o usuário não tem objetivo da medida: o registro é salvo mesmo assim e segue `FL-SAU-PROGRESSO-03`.

**Erros**
- E1 — no passo 3, validação: campo destacado; nada é salvo.
- E2 — falha de rede: valor preservado.

**Pós-condições**
- Novo registro no histórico; valor atual atualizado.

### FL-SAU-PROGRESSO-02 — Corrigir ou excluir um registro

- Ator principal: dono do objetivo, ou responsável.
- Requisitos: RF-SAU-PROGRESSO-003, -004.

**Caminho feliz**
1. Abre o histórico do objetivo e escolhe um registro.
2. "Editar": altera valor, data ou nota e salva; "Excluir": confirmação simples.
3. O app recalcula valor atual, % e gráfico.

**Erros**
- E1 — tentativa de excluir o registro inicial: recusa com orientação (`RN-SAU-PROGRESSO-007`).

### FL-SAU-PROGRESSO-03 — Registrar sem objetivo cadastrado (decidido em 2026-12-09, SAU-P-07)

- Ator principal: membro, em geral pelo assistente.
- Requisitos: RF-SAU-PROGRESSO-005.

**Caminho feliz**
1. O usuário informa "pesei 77,4 kg" (tela ou assistente).
2. O registro é salvo no histórico de peso do membro.
3. Não há objetivo de peso: o app sugere "Criar objetivo de peso", com "Agora não".

**Alternativos**
- A1 — o usuário escolhe "Agora não": o registro fica só no histórico.
- A2 — o usuário escolhe "Criar objetivo": segue `FL-SAU-OBJETIVO-02`, com o valor registrado como valor inicial sugerido.
- A3 — há objetivos ativos de peso: o registro conta para todos e o app mostra o andamento de cada um (`FL-SAU-PROGRESSO-01`).

### FL-SAU-PROGRESSO-04 — Registrar uma avaliação corporal

- Ator principal: membro adulto, responsável (dependente) ou avaliador da família usando o perfil do membro.
- Requisitos: RF-SAU-PROGRESSO-007, -008.

**Caminho feliz**
1. Em Saúde > Progresso, o usuário toca em "Nova avaliação" e escolhe o protocolo (3 dobras, 7 dobras, circunferências completas) ou "Avaliação livre".
2. O app mostra as medidas do protocolo, cada uma com o "como medir" e a unidade.
3. O usuário preenche e salva; cada medida vira um registro, ligado à avaliação.
4. Em avaliação de dobras de adulto, o app calcula e mostra a gordura corporal estimada (`RN-SAU-PROGRESSO-010`).
5. Os objetivos ativos das medidas registradas são recalculados.

**Alternativos**
- A1 — falta sexo ou idade para a estimativa: o app pergunta; sem resposta, salva sem estimativa.
- A2 — protocolo incompleto: o app oferece salvar como avaliação livre.
